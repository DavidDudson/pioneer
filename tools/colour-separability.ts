/**
 * How far apart colours stay for people with colour-vision deficiency. Each colour is simulated with Machado,
 * Oliveira and Fernandes (2009) at full severity, then measured as a Euclidean distance in OKLab.
 */
import type { Matrix } from './colour-space.ts';
import { LINEAR_SRGB_TO_LMS, LMS_TO_OKLAB, SIMULATION } from './colour-space.ts';
import type { LinearRgb } from './token-contrast.ts';

export const VisionType = {
  Normal: 'normal',
  Protanopia: 'protanopia',
  Deuteranopia: 'deuteranopia',
  Tritanopia: 'tritanopia',
} as const;

export type VisionType = (typeof VisionType)[keyof typeof VisionType];

/** A colour as OKLab lightness, green-red and blue-yellow. */
export type Oklab = readonly [number, number, number];

const apply = (matrix: Matrix, vector: Oklab): Oklab => {
  const [first, second, third] = matrix;
  const dot = (row: Oklab): number => row[0] * vector[0] + row[1] * vector[1] + row[2] * vector[2];

  return [dot(first), dot(second), dot(third)];
};

const clip = (value: number): number => Math.min(1, Math.max(0, value));

/** What a viewer with this vision sees of a colour, as linear sRGB. */
export const simulate = (colour: LinearRgb, vision: VisionType): LinearRgb => {
  if (vision === VisionType.Normal) {
    return colour;
  }

  const [red, green, blue] = apply(SIMULATION[vision], [colour.red, colour.green, colour.blue]);

  return { red: clip(red), green: clip(green), blue: clip(blue) };
};

export const toOklab = ({ red, green, blue }: LinearRgb): Oklab => {
  const cones = apply(LINEAR_SRGB_TO_LMS, [red, green, blue]);

  const [long, medium, short] = cones;

  return apply(LMS_TO_OKLAB, [Math.cbrt(long), Math.cbrt(medium), Math.cbrt(short)]);
};

/** OKLab Euclidean distance between two colours as seen with `vision`. */
export const distance = (first: LinearRgb, second: LinearRgb, vision: VisionType): number => {
  const [firstL, firstA, firstB] = toOklab(simulate(first, vision));
  const [secondL, secondA, secondB] = toOklab(simulate(second, vision));

  return Math.hypot(firstL - secondL, firstA - secondA, firstB - secondB);
};

/**
 * The smallest OKLab distance two damage colours may have under any vision type. Damage is always named beside
 * its colour, so colour is a second cue: this keeps types tellable apart, not interchangeable with text.
 */
export const MIN_DISTANCE = 0.03;

export interface NamedColour {
  readonly name: string;
  readonly colour: LinearRgb;
}

export interface Closeness {
  readonly first: string;
  readonly second: string;
  readonly vision: VisionType;
  readonly distance: number;
}

/** Every pair under every vision type, closest first. */
export const closestPairs = (colours: ReadonlyArray<NamedColour>): Array<Closeness> =>
  colours
    .flatMap((first, index) =>
      colours.slice(index + 1).flatMap((second) =>
        Object.values(VisionType).map((vision) => ({
          first: first.name,
          second: second.name,
          vision,
          distance: distance(first.colour, second.colour, vision),
        })),
      ),
    )
    .toSorted((left, right) => left.distance - right.distance);

/** The pairs under `minimum`, closest first. */
export const tooClose = (colours: ReadonlyArray<NamedColour>, minimum: number = MIN_DISTANCE): Array<Closeness> =>
  closestPairs(colours).filter((pair) => pair.distance < minimum);
