import { describe, expect, test } from 'bun:test';

import { cascade, parseTokenRules, resolveToken } from './token-cascade.ts';
import {
  apcaContrast,
  contrastRatio,
  describePairFailure,
  evaluateArithmetic,
  ladderShortfalls,
  measureLadder,
  measurePairs,
  oklchToLinearRgb,
} from './token-contrast.ts';
import type { LinearRgb } from './token-contrast.ts';

const WHITE = 'oklch(1 0 0)';
const BLACK = 'oklch(0 0 0)';

const SRGB_KNEE = 0.04045;
const BYTE = 255;

/** A grey of one sRGB byte (0-255), as linear light. */
function grey(byte: number): LinearRgb {
  const channel = byte / BYTE;
  const linear = channel <= SRGB_KNEE ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

  return { red: linear, green: linear, blue: linear };
}

describe('parseTokenRules and cascade', () => {
  const rules = parseTokenRules([
    `:root { --fr-a: base; --fr-b: base; --fr-c: base; }
     :root[data-mode='light'] { --fr-a: light; }
     @utility palette { --ts-chart-1: var(--fr-a); }
     .other { --local: other; color: red; }`,
    `:root[data-theme="tavern"] { --fr-b: tavern; }
     :root[data-theme='tavern']:not([data-mode='light']) { --fr-c: tavern-dark; }`,
  ]);

  test('reads :root rules and ignores custom properties that are not frontier tokens', () => {
    expect(rules).toHaveLength(4);
  });

  test('applies matching rules by specificity, then source order', () => {
    const tokens = cascade(rules, { 'data-theme': 'tavern', 'data-mode': 'dark' });
    expect(Object.fromEntries(tokens)).toStrictEqual({ '--fr-a': 'base', '--fr-b': 'tavern', '--fr-c': 'tavern-dark' });
  });

  test('a :not() condition stops matching when its attribute does', () => {
    const tokens = cascade(rules, { 'data-theme': 'tavern', 'data-mode': 'light' });
    expect(Object.fromEntries(tokens)).toStrictEqual({ '--fr-a': 'light', '--fr-b': 'tavern', '--fr-c': 'base' });
  });

  test.each([
    ["html[data-theme='t'] { --fr-a: 1; }"],
    ["[data-theme='t'] { --fr-a: 1; }"],
    [":root:is([data-theme='t']) { --fr-a: 1; }"],
    [':root[data-theme] { --fr-a: 1; }'],
    [":root [data-mode='light'] { --fr-a: 1; }"],
    ["@layer tokens { :root[data-theme='t'] { --fr-a: 1; } }"],
    ['@media (prefers-color-scheme: light) { :root { --fr-a: 1; } }'],
    [":root { --fr-a: 1; &[data-mode='light'] { --fr-a: 2; } }"],
  ])('rejects tokens it cannot place in the cascade: %s', (css) => {
    expect(() => parseTokenRules([css])).toThrow('tokens may only be set in top-level');
  });

  test('skips a nested rule that sets only non-colour size tokens', () => {
    const sized = parseTokenRules(['@media (pointer: fine) { :root { --fr-size-control-md: 2.5rem; } }']);
    expect(sized).toStrictEqual([]);
  });

  test('skips a keyframe step that only turns the status angle', () => {
    expect(parseTokenRules(['@keyframes turn { to { --fr-status-angle: 360deg; } }'])).toStrictEqual([]);
  });

  test('still rejects a nested rule that mixes in a colour token', () => {
    expect(() =>
      parseTokenRules(['@media (pointer: fine) { :root { --fr-size-control-md: 2.5rem; --fr-a: 1; } }']),
    ).toThrow('tokens may only be set in top-level');
  });

  test('a later, less specific rule does not beat an earlier, more specific one', () => {
    const ordered = parseTokenRules([`:root[data-mode='light'] { --x: specific; }`, `:root { --x: plain; }`]);
    expect(cascade(ordered, { 'data-mode': 'light' }).get('--x')).toBe('specific');
  });
});

describe('resolveToken', () => {
  const tokens = new Map([
    ['--hue', '70'],
    ['--chroma', '0.02'],
    ['--ramp', 'oklch(0.5 calc(var(--chroma) * 0.5) var(--hue))'],
    ['--fg', 'var(--ramp)'],
    ['--fallback', 'var(--missing, 0.3)'],
    ['--unused-fallback', 'var(--hue, var(--missing))'],
    ['--nested-fallback', 'var(--missing, calc(var(--chroma) * 2))'],
    ['--loop-a', 'var(--loop-b)'],
    ['--loop-b', 'var(--loop-a)'],
  ]);

  test('substitutes nested var() references', () => {
    expect(resolveToken(tokens, '--fg')).toBe('oklch(0.5 calc(0.02 * 0.5) 70)');
  });

  test('uses a fallback only when the token is undefined', () => {
    expect(resolveToken(tokens, '--fallback')).toBe('0.3');
    expect(resolveToken(tokens, '--unused-fallback')).toBe('70');
    expect(resolveToken(tokens, '--nested-fallback')).toBe('calc(0.02 * 2)');
  });

  test('throws on an undefined token or a cycle', () => {
    expect(() => resolveToken(tokens, '--nope')).toThrow('--nope is not defined');
    expect(() => resolveToken(tokens, '--loop-a')).toThrow('--loop-a -> --loop-b -> --loop-a is a cycle');
  });
});

describe('evaluateArithmetic', () => {
  test('multiplies and divides before adding and subtracting', () => {
    expect(evaluateArithmetic('0.018 * 0.33')).toBeCloseTo(0.00594);
    expect(evaluateArithmetic('1 + 2 * 3')).toBe(7);
    expect(evaluateArithmetic('6/4 - 1 + -2')).toBe(-1.5);
  });

  test('rejects what it cannot read, parentheses included', () => {
    expect(() => evaluateArithmetic('1 +')).toThrow('1 + is not a number');
    expect(() => evaluateArithmetic('(1 + 2) * 3')).toThrow('(1 is not a number');
    expect(() => evaluateArithmetic('')).toThrow('is not a number');
  });
});

describe('oklchToLinearRgb', () => {
  test('white and black are the ends of the range', () => {
    expect(oklchToLinearRgb(WHITE).red).toBeCloseTo(1, 4);
    expect(oklchToLinearRgb(BLACK)).toStrictEqual({ red: 0, green: 0, blue: 0 });
  });

  test('evaluates calc() and percentages in components', () => {
    expect(oklchToLinearRgb('oklch(60% calc(0.4 * 0.4) 52)')).toStrictEqual(oklchToLinearRgb('oklch(0.6 0.16 52)'));
  });

  // Chromium paints oklch(0.705 0.19 25) as rgb(255 101 97): red is out of sRGB gamut and clipped.
  test('clips out-of-gamut channels as the browser does', () => {
    expect(oklchToLinearRgb('oklch(0.705 0.19 25)').red).toBe(1);
  });

  test('rejects other colour formats and alpha', () => {
    expect(() => oklchToLinearRgb('#fff')).toThrow('not an oklch() colour');
    expect(() => oklchToLinearRgb('oklch(1 0 0 / 0.5)')).toThrow('no alpha');
  });
});

describe('contrastRatio', () => {
  test('is 21:1 for black on white, in either order, and 1:1 for a colour on itself', () => {
    const white = oklchToLinearRgb(WHITE);
    const black = oklchToLinearRgb(BLACK);
    expect(contrastRatio(black, white)).toBeCloseTo(21, 2);
    expect(contrastRatio(white, black)).toBeCloseTo(21, 2);
    expect(contrastRatio(white, white)).toBe(1);
  });

  // WebAIM's checker gives #767676 on white 4.54:1; #767676 is oklch(0.5658 0 0).
  test('matches the WCAG 2 reference value for #767676 on white', () => {
    expect(contrastRatio(oklchToLinearRgb('oklch(0.5658 0 0)'), oklchToLinearRgb(WHITE))).toBeCloseTo(4.54, 2);
  });
});

// Reference values from APCA-W3 0.0.98G-4g (Myndex's calculator).
describe('apcaContrast', () => {
  test('is positive for dark text on light, negative for light on dark', () => {
    expect(apcaContrast(grey(136), grey(BYTE))).toBeCloseTo(63.06, 1);
    expect(apcaContrast(grey(BYTE), grey(136))).toBeCloseTo(-68.54, 1);
  });

  test('is about 106 for black on white and -108 for white on black', () => {
    expect(apcaContrast(grey(0), grey(BYTE))).toBeCloseTo(106.04, 1);
    expect(apcaContrast(grey(BYTE), grey(0))).toBeCloseTo(-107.88, 1);
  });

  test('weights the channels: green reads brightest, then red, then blue', () => {
    const black = grey(0);
    const onBlack = (colour: LinearRgb): number => Math.abs(apcaContrast(colour, black));
    const red = onBlack({ red: 1, green: 0, blue: 0 });
    const green = onBlack({ red: 0, green: 1, blue: 0 });
    const blue = onBlack({ red: 0, green: 0, blue: 1 });
    expect(green).toBeGreaterThan(red);
    expect(red).toBeGreaterThan(blue);
  });

  test('is 0 for pairs too close to read in either polarity, and not just outside the clip', () => {
    expect(apcaContrast(grey(138), grey(136))).toBe(0);
    const darkOnLight = apcaContrast(grey(136), grey(160));
    const lightOnDark = apcaContrast(grey(160), grey(136));
    expect(Math.abs(darkOnLight)).toBeGreaterThan(0);
    expect(Math.abs(lightOnDark)).toBeGreaterThan(0);
  });

  test('is 0 for a colour on itself and for pairs too close to read', () => {
    expect(apcaContrast(grey(136), grey(136))).toBe(0);
    expect(apcaContrast(grey(136), grey(138))).toBe(0);
  });
});

describe('describePairFailure', () => {
  const measured = { foreground: 'fg', background: 'bg', ratio: 5, minimumRatio: 4.5, lc: 70, minimumLc: 60 };

  test('is undefined when the ratio and the Lc are both met', () => {
    expect(describePairFailure(measured)).toBeUndefined();
  });

  test('passes a pair exactly on both minimums and fails one just under', () => {
    expect(describePairFailure({ ...measured, ratio: 4.5, lc: 60 })).toBeUndefined();
    expect(describePairFailure({ ...measured, lc: 59.99 })).toBeDefined();
  });

  test('names a pair that passes on ratio but reads poorly, with both numbers', () => {
    expect(describePairFailure({ ...measured, lc: 48.12 })).toBe(
      'fg on bg is Lc 48.1 (needs 60) and 5.00:1 (needs 4.5:1)',
    );
  });

  test('names a pair that passes on Lc but not on ratio', () => {
    expect(describePairFailure({ ...measured, ratio: 4 })).toBe(
      'fg on bg is Lc 70.0 (needs 60) and 4.00:1 (needs 4.5:1)',
    );
  });
});

describe('measurePairs', () => {
  test('measures every foreground against every background of a pair', () => {
    const tokens = new Map([
      ['--fr-fg', BLACK],
      ['--fr-muted', 'oklch(0.9 0 0)'],
      ['--fr-bg', WHITE],
    ]);

    const results = measurePairs(tokens, [
      { foreground: ['fg', 'muted'], background: ['bg'], minimumRatio: 4.5, minimumLc: 60 },
    ]);

    expect(results.map(({ foreground, background, ratio }) => [foreground, background, ratio < 4.5])).toStrictEqual([
      ['fg', 'bg', false],
      ['muted', 'bg', true],
    ]);

    expect(results.map(({ lc }) => lc > 60)).toStrictEqual([true, false]);
  });
});

describe('a themed stylesheet end to end', () => {
  const css = `:root { --fr-ink: oklch(0.2 0 0); --fr-paper: oklch(0.98 0 0); }
    :root[data-theme='t'][data-mode='light'] { --fr-paper: oklch(0.5 0 0); }`;

  const pairs = [{ foreground: ['ink'], background: ['paper'], minimumRatio: 4.5, minimumLc: 60 }];

  const failing = (attributes: Record<string, string>): Array<boolean> =>
    measurePairs(cascade(parseTokenRules([css]), attributes), pairs).map(
      (result) => describePairFailure(result) !== undefined,
    );

  test('flags a pair only in the theme and mode whose override drops it below its minimum', () => {
    expect(failing({ 'data-theme': 't', 'data-mode': 'light' })).toStrictEqual([true]);
    expect(failing({ 'data-theme': 't', 'data-mode': 'dark' })).toStrictEqual([false]);
    expect(failing({ 'data-theme': 'other', 'data-mode': 'light' })).toStrictEqual([false]);
  });
});

describe('measureLadder', () => {
  const tokens = new Map([
    ['--fr-low', 'oklch(0.2 0 0)'],
    ['--fr-mid', 'oklch(calc(0.2 + 0.05) 0 0)'],
    ['--fr-high', 'oklch(0.1 0 0)'],
  ]);

  test('gives the lightness each level gains on the one below, negative when it steps down', () => {
    const [first, second] = measureLadder(tokens, ['low', 'mid', 'high']);
    expect(first).toMatchObject({ lower: 'low', upper: 'mid' });
    expect(first?.step).toBeCloseTo(0.05);
    expect(second).toMatchObject({ lower: 'mid', upper: 'high' });
    expect(second?.step).toBeCloseTo(-0.15);
  });
});

describe('ladderShortfalls', () => {
  const tokens = new Map([
    ['--fr-a', 'oklch(0.2 0 0)'],
    ['--fr-b', 'oklch(0.25 0 0)'],
    ['--fr-c', 'oklch(0.27 0 0)'],
    ['--fr-d', 'oklch(0.1 0 0)'],
  ]);

  test('passes a rung that gains the minimum, float noise included', () => {
    expect(ladderShortfalls(tokens, ['a', 'b'], 0.05)).toStrictEqual([]);
    expect(
      ladderShortfalls(
        new Map([
          ['--fr-x', 'oklch(0.974 0 0)'],
          ['--fr-y', 'oklch(0.994 0 0)'],
        ]),
        ['x', 'y'],
        0.02,
      ),
    ).toStrictEqual([]);
  });

  test('flags a rung below the minimum and a rung that steps down', () => {
    expect(ladderShortfalls(tokens, ['a', 'b', 'c', 'd'], 0.04).map(({ upper }) => upper)).toStrictEqual(['c', 'd']);
  });
});
