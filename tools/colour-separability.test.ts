import { describe, expect, test } from 'bun:test';

import {
  closePairs,
  closestPairs,
  distance,
  MIN_DISTANCE,
  simulate,
  toOklab,
  VisionType,
} from './colour-separability.ts';
import type { NamedColour } from './colour-separability.ts';
import { oklchToLinearRgb } from './token-contrast.ts';

const named = (name: string, colour: string): NamedColour => ({ name, colour: oklchToLinearRgb(colour) });

describe('toOklab', () => {
  test('inverts oklch: lightness, then chroma and hue as the a and b axes', () => {
    const [lightness, greenRed, blueYellow] = toOklab(oklchToLinearRgb('oklch(0.7 0.1 200)'));
    const radians = (200 * Math.PI) / 180;

    expect(lightness).toBeCloseTo(0.7, 3);
    expect(greenRed).toBeCloseTo(0.1 * Math.cos(radians), 3);
    expect(blueYellow).toBeCloseTo(0.1 * Math.sin(radians), 3);
  });
});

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

  test.each([
    [VisionType.Protanopia, 'oklch(0.63 0.26 29)'],
    [VisionType.Deuteranopia, 'oklch(0.63 0.26 29)'],
  ])('%s sees pure red as a dark yellow-brown, not as red', (vision, red) => {
    const seen = simulate(oklchToLinearRgb(red), vision);

    expect(seen.red).toBeGreaterThan(seen.blue * 5);
    expect(seen.green).toBeGreaterThan(0.1);
  });

  test('tritanopia collapses blue and yellow-green', () => {
    const blue = oklchToLinearRgb('oklch(0.7 0.12 250)');
    const green = oklchToLinearRgb('oklch(0.7 0.12 160)');

    expect(distance(blue, green, VisionType.Tritanopia)).toBeLessThan(distance(blue, green, VisionType.Normal));
  });
});

describe('closePairs', () => {
  test('fails two hues two degrees apart', () => {
    const pairs = closePairs([named('fire', 'oklch(0.8 0.19 28)'), named('bleed', 'oklch(0.8 0.19 30)')]);

    expect(pairs.length).toBeGreaterThan(0);
    expect(pairs.every(({ distance: apart }) => apart < MIN_DISTANCE)).toBe(true);
  });

  test('passes hues a third of a turn apart and a step apart in lightness', () => {
    const pairs = closePairs([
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
