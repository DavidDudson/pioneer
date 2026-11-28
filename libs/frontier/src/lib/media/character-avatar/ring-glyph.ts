import type { IconGlyph } from '../../icon/icon-glyph';

/** The icon grid is 24 units; the ring is centred on it. */
const CENTRE = 12;

/** The band's edges, as radii: just outside a portrait that fills the box, about 6% of its width thick. */
const OUTER_RADIUS = 11.76;
const INNER_RADIUS = 10.32;

/** The SVG attribute that holds a path's outline. */
const PATH_DATA = 'd';

const DECIMALS = 3;

interface Point {
  readonly across: number;
  readonly down: number;
}

function round(value: number): number {
  return Number(value.toFixed(DECIMALS));
}

/** The point at `share` (0 at the left end, 1 at the right end) along the lower half of a circle of `radius`. */
function onArc(share: number, radius: number): Point {
  const angle = Math.PI * share;

  return { across: round(CENTRE - radius * Math.cos(angle)), down: round(CENTRE + radius * Math.sin(angle)) };
}

/** The ring from `start` to `end` (shares 0..1 along its lower half, left to right) as a filled band; empty for none. */
export function ringGlyph(start: number, end: number): IconGlyph {
  if (end <= start) {
    return [];
  }

  const outerStart = onArc(start, OUTER_RADIUS);
  const outerEnd = onArc(end, OUTER_RADIUS);
  const innerEnd = onArc(end, INNER_RADIUS);
  const innerStart = onArc(start, INNER_RADIUS);

  const outline = [
    `M ${outerStart.across} ${outerStart.down}`,
    `A ${OUTER_RADIUS} ${OUTER_RADIUS} 0 0 0 ${outerEnd.across} ${outerEnd.down}`,
    `L ${innerEnd.across} ${innerEnd.down}`,
    `A ${INNER_RADIUS} ${INNER_RADIUS} 0 0 1 ${innerStart.across} ${innerStart.down}`,
    'Z',
  ].join(' ');

  return [
    [
      'path',
      Object.fromEntries([
        [PATH_DATA, outline],
        ['fill', 'currentColor'],
      ]),
    ],
  ];
}
