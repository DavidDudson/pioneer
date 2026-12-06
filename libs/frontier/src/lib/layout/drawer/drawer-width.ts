/** How wide a docked drawer is. Resizing steps between them, so the width is always a token. */
export const DrawerWidth = { Narrow: 'narrow', Default: 'default', Wide: 'wide' } as const;

export type DrawerWidth = (typeof DrawerWidth)[keyof typeof DrawerWidth];

/** Narrowest to widest, the order the resize handle steps through. */
export const WIDTHS: ReadonlyArray<DrawerWidth> = [DrawerWidth.Narrow, DrawerWidth.Default, DrawerWidth.Wide];

/** Each width's message key, spelled out in full. */
export const WIDTH_LABELS: Readonly<Record<DrawerWidth, string>> = {
  narrow: 'frontier.drawer.width.narrow',
  default: 'frontier.drawer.width.default',
  wide: 'frontier.drawer.width.wide',
};

/** The width closest to a drag that ended `px` wide, given how wide each width is in px. */
export function nearestWidth(px: number, measured: Readonly<Record<DrawerWidth, number>>): DrawerWidth {
  let nearest: DrawerWidth = DrawerWidth.Default;

  for (const width of WIDTHS) {
    if (Math.abs(measured[width] - px) < Math.abs(measured[nearest] - px)) {
      nearest = width;
    }
  }

  return nearest;
}
