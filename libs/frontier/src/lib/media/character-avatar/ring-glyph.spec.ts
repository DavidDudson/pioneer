import { describe, expect, it } from 'vitest';

import { ringGlyph } from './ring-glyph';

function pathOf(start: number, end: number): string {
  const [band] = ringGlyph(start, end);

  return String(band?.[1]['d']);
}

describe(ringGlyph, () => {
  it('draws nothing for an empty span', () => {
    expect(ringGlyph(0.5, 0.5)).toStrictEqual([]);
    expect(ringGlyph(0.7, 0.2)).toStrictEqual([]);
  });

  it('fills the band, so the icon line stays 1px', () => {
    const [band] = ringGlyph(0, 1);
    expect(band?.[0]).toBe('path');
    expect(band?.[1]['fill']).toBe('currentColor');
  });

  it('runs the whole ring from the left edge to the right edge along the bottom', () => {
    expect(pathOf(0, 1)).toBe('M 0.24 12 A 11.76 11.76 0 0 0 23.76 12 L 22.32 12 A 10.32 10.32 0 0 1 1.68 12 Z');
  });

  it('puts the middle of the ring at the bottom', () => {
    expect(pathOf(0, 0.5)).toContain('11.76 11.76 0 0 0 12 23.76');
  });
});
