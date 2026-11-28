import { describe, expect, test } from 'bun:test';

import { closestPairs, distance, MIN_DISTANCE, simulate, tooClose, VisionType } from './colour-separability.ts';
import type { NamedColour } from './colour-separability.ts';
import { oklchToLinearRgb } from './token-contrast.ts';

const named = (name: string, colour: string): NamedColour => ({ name, colour: oklchToLinearRgb(colour) });

describe('simulate', () => {
  test('leaves a colour alone for normal vision', () => {
    const colour = oklchToLinearRgb('oklch(0.7 0.15 30)');

    expect(simulate(colour, VisionType.Normal)).toEqual(colour);
  });

  test.each([VisionType.Protanopia, VisionType.Deuteranopia])('%s collapses red and green onto one axis', (vision) => {
    const red = oklchToLinearRgb('oklch(0.7 0.19 30)');
    const green = oklchToLinearRgb('oklch(0.7 0.19 145)');

    expect(distance(red, green, vision)).toBeLessThan(distance(red, green, VisionType.Normal));
  });

  test('tritanopia collapses blue and yellow-green', () => {
    const blue = oklchToLinearRgb('oklch(0.7 0.12 250)');
    const green = oklchToLinearRgb('oklch(0.7 0.12 160)');

    expect(distance(blue, green, VisionType.Tritanopia)).toBeLessThan(distance(blue, green, VisionType.Normal));
  });
});

describe('tooClose', () => {
  test('fails two hues two degrees apart', () => {
    const pairs = tooClose([named('fire', 'oklch(0.8 0.19 28)'), named('bleed', 'oklch(0.8 0.19 30)')]);

    expect(pairs.length).toBeGreaterThan(0);
    expect(pairs.every(({ distance: apart }) => apart < MIN_DISTANCE)).toBe(true);
  });

  test('passes hues a third of a turn apart and a step apart in lightness', () => {
    const pairs = tooClose([
      named('fire', 'oklch(0.6 0.15 30)'),
      named('poison', 'oklch(0.8 0.15 150)'),
      named('cold', 'oklch(0.95 0.15 270)'),
    ]);

    expect(pairs).toEqual([]);
  });

  test('names the pair and the vision type that blur', () => {
    const [closest] = closestPairs([named('physical', 'oklch(0.8 0.015 250)'), named('sonic', 'oklch(0.8 0.12 185)')]);

    expect(closest?.first).toBe('physical');
    expect(closest?.second).toBe('sonic');
    expect(Object.values(VisionType)).toContain(closest?.vision ?? VisionType.Normal);
  });
});
