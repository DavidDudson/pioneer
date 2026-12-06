import { describe, expect, test } from 'bun:test';

import { CharacterPortrait, PORTRAIT_MAX_LENGTH, PortraitProblem, portraitProblem } from './character-portrait';

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const HEADER_LENGTH = [0, 0, 0, 13];
const HEADER_TYPE = [73, 72, 68, 82];

/** The four bytes of a big-endian number. */
function word(value: number): ReadonlyArray<number> {
  return [
    Math.floor(value / 2 ** 24) % 256,
    Math.floor(value / 2 ** 16) % 256,
    Math.floor(value / 2 ** 8) % 256,
    value % 256,
  ];
}

/** A PNG's opening bytes, which is all the checks read, as base64. */
function png(width: number, height: number, signature: ReadonlyArray<number> = SIGNATURE): string {
  const bytes = [...signature, ...HEADER_LENGTH, ...HEADER_TYPE, ...word(width), ...word(height), 8, 6, 0, 0, 0];

  return btoa(String.fromCodePoint(...bytes));
}

describe('portraitProblem', () => {
  test.each([
    [1, 1],
    [256, 256],
    [4096, 4096],
  ])('takes a %sx%s PNG', (width, height) => {
    expect(portraitProblem(png(width, height))).toBeUndefined();
  });

  test('refuses a PNG that is not square', () => {
    expect(portraitProblem(png(256, 128))).toBe(PortraitProblem.NotSquare);
  });

  test('refuses an empty PNG', () => {
    expect(portraitProblem(png(0, 0))).toBe(PortraitProblem.NotSquare);
  });

  test('refuses a file that is not a PNG', () => {
    expect(portraitProblem(png(8, 8, [255, 216, 255, 224, 0, 16, 74, 70]))).toBe(PortraitProblem.NotPng);
  });

  test('refuses text that is not base64', () => {
    expect(portraitProblem('not base64 at all!!')).toBe(PortraitProblem.NotPng);
  });

  test('refuses a PNG over the size cap', () => {
    expect(portraitProblem(png(8, 8).padEnd(PORTRAIT_MAX_LENGTH + 4, 'A'))).toBe(PortraitProblem.TooLarge);
  });
});

describe('CharacterPortrait', () => {
  test('takes a square PNG', () => {
    expect(CharacterPortrait.safeParse(png(64, 64)).success).toBe(true);
  });

  test('refuses a PNG that is not square', () => {
    expect(CharacterPortrait.safeParse(png(64, 32)).success).toBe(false);
  });
});
