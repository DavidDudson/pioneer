import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

import { ColorMode } from '../libs/frontier/src/lib/theme/theme.ts';
import { DamageTone } from '../libs/frontier/src/lib/tokens.ts';
import { renderSignalCss, SIGNAL_GROUPS, SignalHues, solveMode, tokenName } from './signal-colours.ts';
import type { SignalToken } from './signal-colours.ts';
import { readSurfaces } from './signal-surfaces.ts';
import { contrastRatio, oklchToLinearRgb } from './token-contrast.ts';

const STYLES = 'libs/frontier/src/styles/';
const MODES = [ColorMode.Dark, ColorMode.Light] as const;

const hues = SignalHues.parse(JSON.parse(readFileSync('libs/frontier/src/tokens/signal-hues.json', 'utf8')));

const solve = (mode: ColorMode): Array<SignalToken> => solveMode(hues, { mode, surfaces: readSurfaces(mode) });

const GENERATED = readFileSync(`${STYLES}signal.color.css`, 'utf8');

describe('signal hues', () => {
  test('hold exactly the damage types components know', () => {
    expect(Object.keys(hues.damage).toSorted()).toEqual(Object.values(DamageTone).toSorted());
  });

  test('every type has a Tailwind colour in frontier.css', () => {
    const frontier = readFileSync(`${STYLES}frontier.css`, 'utf8');

    for (const tone of Object.values(DamageTone)) {
      expect(frontier).toContain(`--color-damage-${tone}: var(--fr-damage-${tone});`);
    }
  });
});

describe('generated colours', () => {
  test('signal.color.css is what the hue list generates (run `bun run tokens`)', () => {
    expect(GENERATED).toBe(renderSignalCss(solve(ColorMode.Dark), solve(ColorMode.Light)));
  });

  test('semantic.css holds no literal colour', () => {
    expect(readFileSync(`${STYLES}semantic.css`, 'utf8')).not.toContain('oklch(');
  });

  test.each(MODES)('every followed colour reaches its contrast in %s mode', (mode) => {
    const surfaces = readSurfaces(mode);

    const followed = SIGNAL_GROUPS.flatMap((group) =>
      Object.entries(hues[group])
        .filter(([, entry]) => entry.lightness === undefined)
        .map(([entryName]) => tokenName(group, entryName)),
    );

    const followedSet = new Set(followed);
    const tokens = solveMode(hues, { mode, surfaces }).filter(({ name }) => followedSet.has(name));

    expect(tokens.length).toBeGreaterThan(0);

    for (const { name, value } of tokens) {
      for (const surface of surfaces) {
        // The solver bisects to 3 decimals of lightness, so allow its rounding.
        expect(contrastRatio(oklchToLinearRgb(value), surface), `${name} in ${mode}`).toBeGreaterThanOrEqual(
          hues.contrast[mode] - 0.05,
        );
      }
    }
  });

  test('a colour that cannot reach the contrast throws', () => {
    expect(() =>
      solveMode(
        {
          ...hues,
          contrast: { dark: 30, light: 30 },
          damage: {},
          flash: {},
          rune: { base: { hue: 0, chroma: 0.1, tone: 0 } },
        },
        { mode: ColorMode.Dark, surfaces: readSurfaces(ColorMode.Dark) },
      ),
    ).toThrow(RangeError);
  });
});
