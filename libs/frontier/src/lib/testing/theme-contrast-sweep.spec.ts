import { describe, expect, it } from 'vitest';

import { ColorMode, THEMES } from '../theme/theme';
import { allCombos, combosToSweep, isSwept } from './theme-contrast-sweep';
import type { SweepStory } from './theme-contrast-sweep';

const modeCount = Object.values(ColorMode).length;

function story(a11y: NonNullable<SweepStory['parameters']['a11y']>, viewMode = 'story'): SweepStory {
  return { parameters: { a11y }, viewMode };
}

describe(allCombos, () => {
  it('pairs every registered theme with every colour mode', () => {
    const combos = allCombos();

    expect(combos).toHaveLength(THEMES.length * modeCount);

    for (const { name } of THEMES) {
      expect(combos.filter(({ theme }) => theme === name).map(({ mode }) => mode)).toStrictEqual(
        Object.values(ColorMode),
      );
    }
  });
});

describe(combosToSweep, () => {
  it('leaves out the combo the story already ran in and keeps the rest', () => {
    const swept = combosToSweep({ theme: 'frontier', mode: ColorMode.Dark });

    expect(swept).toHaveLength(THEMES.length * modeCount - 1);
    expect(swept).not.toContainEqual({ theme: 'frontier', mode: ColorMode.Dark });
    expect(swept).toContainEqual({ theme: 'frontier', mode: ColorMode.Light });
  });

  it('sweeps every combo when the story ran in none of them', () => {
    expect(combosToSweep({ theme: '', mode: '' })).toHaveLength(THEMES.length * modeCount);
  });
});

describe(isSwept, () => {
  it('sweeps a story whose axe pass fails the test', () => {
    expect(isSwept(story({ test: 'error' }))).toBe(true);
  });

  it.each([
    ['off', { test: 'off' }],
    ['todo', { test: 'todo' }],
    ['disabled', { test: 'error', disable: true }],
    ['contrast turned off', { test: 'error', config: { rules: [{ id: 'color-contrast', enabled: false }] } }],
  ])('skips a story whose a11y is %s', (_name, a11y) => {
    expect(isSwept(story(a11y))).toBe(false);
  });

  it('still sweeps a story that turns off another rule', () => {
    expect(isSwept(story({ test: 'error', config: { rules: [{ id: 'region', enabled: false }] } }))).toBe(true);
  });

  it('skips outside the story view', () => {
    expect(isSwept(story({ test: 'error' }, 'docs'))).toBe(false);
  });
});
