import { describe, expect, it } from 'vitest';

import { DrawerWidth, nearestWidth } from './drawer-width';

const MEASURED = { narrow: 320, default: 448, wide: 640 } as const;

describe(nearestWidth, () => {
  it.each([
    [0, DrawerWidth.Narrow],
    [320, DrawerWidth.Narrow],
    [383, DrawerWidth.Narrow],
    [449, DrawerWidth.Default],
    [543, DrawerWidth.Default],
    [545, DrawerWidth.Wide],
    [2000, DrawerWidth.Wide],
  ])('snaps a drag of %ipx to %s', (px, expected) => {
    expect(nearestWidth(px, MEASURED)).toBe(expected);
  });
});
