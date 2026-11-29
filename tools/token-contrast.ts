/**
 * Contrast of frontier's semantic colour tokens, worked out from the CSS rather than a browser. Shared by
 * tools/check-token-contrast.ts and its tests. Tokens come resolved from ./token-cascade.ts; `calc()` is
 * evaluated here and the `oklch()` converted to sRGB, clipped to gamut as Chromium paints it, for the WCAG 2
 * contrast ratio.
 */
import {
  APCA,
  CUBE,
  FLARE,
  LMS_TO_LINEAR_SRGB,
  LUMINANCE_WEIGHTS,
  OKLAB_TO_LMS,
  OKLCH_FULL_CHROMA,
} from './colour-space.ts';
import { resolveToken } from './token-cascade.ts';

function number(text: string): number {
  const value = Number(text);

  if (text.trim() === '' || Number.isNaN(value)) {
    throw new TypeError(`${text} is not a number`);
  }

  return value;
}

/**
 * Evaluates a `calc()` body of plain numbers joined by `* / + -`, without parentheses: all the tokens use.
 * CSS requires spaces around `+` and `-`, so they split terms; `*` and `/` bind tighter within a term.
 */
export function evaluateArithmetic(expression: string): number {
  const [first = '', ...rest] = expression.trim().split(/\s+(?<operator>[+-])\s+/u);
  let total = evaluateTerm(first);

  for (let index = 0; index < rest.length; index += 2) {
    const operand = evaluateTerm(rest[index + 1] ?? '');
    total = rest[index] === '+' ? total + operand : total - operand;
  }

  return total;
}

function evaluateTerm(text: string): number {
  const [head = '', ...factors] = text.split(/\s*(?<operator>[*/])\s*/u);
  let value = number(head);

  for (let index = 0; index < factors.length; index += 2) {
    const operand = number(factors[index + 1] ?? '');
    value = factors[index] === '*' ? value * operand : value / operand;
  }

  return value;
}

/** Linear-light sRGB channels, each 0–1. */
export interface LinearRgb {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
}

interface Oklch {
  readonly lightness: number;
  readonly chroma: number;
  readonly hue: number;
}

const CALC = /calc\((?<expression>[^()]*)\)/gu;
const OKLCH = /^oklch\((?<body>[^()]*)\)$/u;
const PERCENT = 100;
const DEGREES_PER_HALF_TURN = 180;
const OKLCH_COMPONENTS = 3;

function component(text: string, hundredPercent: number): number {
  return text.endsWith('%') ? (number(text.slice(0, -1)) / PERCENT) * hundredPercent : number(text);
}

/** Reads an opaque `oklch(L C H)`. Anything else throws, so a new colour format fails the check, never passes it. */
function parseOklch(color: string): Oklch {
  const calculated = color
    .trim()
    .replaceAll(CALC, (_match, expression: string) => String(evaluateArithmetic(expression)));

  const body = OKLCH.exec(calculated)?.groups?.['body'];

  if (body === undefined) {
    throw new TypeError(`${color} is not an oklch() colour`);
  }

  const parts = body.trim().split(/\s+/u);
  const [lightness = '', chroma = '', hue = ''] = parts;

  if (parts.length !== OKLCH_COMPONENTS) {
    throw new TypeError(`${color} needs exactly L, C and H (no alpha)`);
  }

  return { lightness: component(lightness, 1), chroma: component(chroma, OKLCH_FULL_CHROMA), hue: number(hue) };
}

export const clip = (value: number): number => Math.min(1, Math.max(0, value));

/** An opaque `oklch()` as linear sRGB, each channel clipped to gamut as Chromium paints it. */
export function oklchToLinearRgb(color: string): LinearRgb {
  const { lightness, chroma, hue } = parseOklch(color);
  const radians = (hue * Math.PI) / DEGREES_PER_HALF_TURN;
  const greenRed = chroma * Math.cos(radians);
  const blueYellow = chroma * Math.sin(radians);
  const cones = OKLAB_TO_LMS.map(([fromA, fromB]) => (lightness + fromA * greenRed + fromB * blueYellow) ** CUBE);

  const [red = 0, green = 0, blue = 0] = LMS_TO_LINEAR_SRGB.map((row) =>
    clip(row.reduce((sum, weight, index) => sum + weight * (cones[index] ?? 0), 0)),
  );

  return { red, green, blue };
}

/** WCAG 2 relative luminance. */
export function relativeLuminance({ red, green, blue }: LinearRgb): number {
  const [redWeight, greenWeight, blueWeight] = LUMINANCE_WEIGHTS;

  return redWeight * red + greenWeight * green + blueWeight * blue;
}

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrastRatio(first: LinearRgb, second: LinearRgb): number {
  const [lighter = 0, darker = 0] = [relativeLuminance(first), relativeLuminance(second)].toSorted(
    (left, right) => right - left,
  );

  return (lighter + FLARE) / (darker + FLARE);
}

/** Linear light to the sRGB-encoded value APCA raises to its own power. */
function encodeSrgb(channel: number): number {
  return channel <= APCA.srgbKnee
    ? APCA.srgbLinearSlope * channel
    : APCA.srgbScale * channel ** APCA.srgbExponent - APCA.srgbOffset;
}

/** One channel's contribution to APCA luminance, before its weight. */
function apcaChannel(channel: number): number {
  return clip(encodeSrgb(clip(channel))) ** APCA.gamma;
}

function apcaLuminance({ red, green, blue }: LinearRgb): number {
  const [redWeight, greenWeight, blueWeight] = APCA.weights;
  const luminance = redWeight * apcaChannel(red) + greenWeight * apcaChannel(green) + blueWeight * apcaChannel(blue);

  return luminance > APCA.blackThreshold ? luminance : luminance + (APCA.blackThreshold - luminance) ** APCA.blackClamp;
}

/**
 * APCA lightness contrast (Lc) of text on a background: positive for dark text on a light background, negative for
 * light on dark, 0 when the two are the same or too close to tell apart. Not symmetric, so the order matters.
 */
export function apcaContrast(text: LinearRgb, background: LinearRgb): number {
  const textLuminance = apcaLuminance(text);
  const backgroundLuminance = apcaLuminance(background);

  if (Math.abs(backgroundLuminance - textLuminance) < APCA.minimumDelta) {
    return 0;
  }

  const percent = 100;

  if (backgroundLuminance > textLuminance) {
    const sapc = (backgroundLuminance ** APCA.normalBackground - textLuminance ** APCA.normalText) * APCA.scale;

    return sapc < APCA.lowClip ? 0 : (sapc - APCA.offset) * percent;
  }

  const sapc = (backgroundLuminance ** APCA.reverseBackground - textLuminance ** APCA.reverseText) * APCA.scale;

  return sapc > -APCA.lowClip ? 0 : (sapc + APCA.offset) * percent;
}

export interface PairSpec {
  readonly foreground: ReadonlyArray<string>;
  readonly background: ReadonlyArray<string>;
  /** WCAG 2 contrast ratio the pair must reach. */
  readonly minimumRatio: number;
  /** APCA Lc (absolute) the pair must reach. */
  readonly minimumLc: number;
}

export interface PairResult {
  readonly foreground: string;
  readonly background: string;
  readonly ratio: number;
  readonly minimumRatio: number;
  /** Absolute APCA Lc of the foreground on the background. */
  readonly lc: number;
  readonly minimumLc: number;
}

/** Every foreground × background of every pair under one set of tokens; names are `--fr-` tokens unprefixed. */
export function measurePairs(tokens: ReadonlyMap<string, string>, pairs: ReadonlyArray<PairSpec>): Array<PairResult> {
  const colour = (name: string): LinearRgb => oklchToLinearRgb(resolveToken(tokens, `--fr-${name}`));

  return pairs.flatMap(({ foreground, background, minimumRatio, minimumLc }) =>
    foreground.flatMap((fg) =>
      background.map((bg) => ({
        foreground: fg,
        background: bg,
        ratio: contrastRatio(colour(fg), colour(bg)),
        minimumRatio,
        lc: Math.abs(apcaContrast(colour(fg), colour(bg))),
        minimumLc,
      })),
    ),
  );
}

/** A measured pair that misses its WCAG 2 ratio or its APCA Lc, worded with both numbers. */
export function describePairFailure({
  foreground,
  background,
  ratio,
  minimumRatio,
  lc,
  minimumLc,
}: PairResult): string | undefined {
  if (ratio >= minimumRatio && lc >= minimumLc) {
    return undefined;
  }

  return `${foreground} on ${background} is Lc ${lc.toFixed(1)} (needs ${minimumLc}) and ${ratio.toFixed(2)}:1 (needs ${minimumRatio}:1)`;
}

function lightnessOf(tokens: ReadonlyMap<string, string>, name: string): number {
  return parseOklch(resolveToken(tokens, `--fr-${name}`)).lightness;
}

export interface LadderResult {
  readonly lower: string;
  readonly upper: string;
  readonly step: number;
}

/** Lightness gained from each token to the next in a ladder ordered low to high; negative when a level steps the wrong way. */
export function measureLadder(tokens: ReadonlyMap<string, string>, ladder: ReadonlyArray<string>): Array<LadderResult> {
  return ladder.slice(1).map((upper, index) => {
    const lower = ladder[index] ?? upper;

    return { lower, upper, step: lightnessOf(tokens, upper) - lightnessOf(tokens, lower) };
  });
}

/** Float noise below this does not count as a shortfall: 0.994 - 0.974 is 0.02000000000000002, not 0.02. */
const LADDER_TOLERANCE = 1e-9;

/** The rungs of a ladder that gain less than `minimum` lightness on the one below, or step down. */
export function ladderShortfalls(
  tokens: ReadonlyMap<string, string>,
  ladder: ReadonlyArray<string>,
  minimum: number,
): Array<LadderResult> {
  return measureLadder(tokens, ladder).filter(({ step }) => step < minimum - LADDER_TOLERANCE);
}
