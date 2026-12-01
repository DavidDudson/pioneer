import type { AxeResults } from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ColorMode, THEMES } from '../theme/theme';
import { allCombos, combosToSweep, isSwept, themeContrastSweep } from './theme-contrast-sweep';
import type { A11yParameter, ContrastRunner, SweepStory } from './theme-contrast-sweep';

const modeCount = Object.values(ColorMode).length;

function story(a11y: A11yParameter, viewMode = 'story'): SweepStory {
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

  it.each<[string, A11yParameter]>([
    ['off', { test: 'off' }],
    ['todo', { test: 'todo' }],
    ['disabled', { test: 'error', disable: true }],
    ['contrast turned off', { test: 'error', config: { rules: [{ id: 'color-contrast', enabled: false }] } }],
  ])('skips a story whose a11y is %s', (_name, a11y) => {
    expect(isSwept(story(a11y))).toBe(false);
  });

  it('skips a story that turns contrast off through the axe options', () => {
    expect(isSwept(story({ test: 'error', options: { rules: { 'color-contrast': { enabled: false } } } }))).toBe(false);
  });

  it('still sweeps a story that turns off another rule', () => {
    expect(isSwept(story({ test: 'error', config: { rules: [{ id: 'region', enabled: false }] } }))).toBe(true);
  });

  it('skips outside the story view', () => {
    expect(isSwept(story({ test: 'error' }, 'docs'))).toBe(false);
  });
});

/** A stubbed axe result with one violation per selector; the sweep reads only these fields. */
function results(violations: ReadonlyArray<string>): AxeResults {
  // SAFETY: the sweep reads only `violations[].nodes[].target` and `failureSummary`, which this builds.
  return {
    violations: violations.map((selector) => ({ nodes: [{ target: [selector], failureSummary: 'low contrast' }] })),
  } as AxeResults;
}

/** Where the stubbed axe finds a violation, by `theme/mode`. */
const FAILING = new Map([['veil/light', ['.badge']]]);

function violationsIn({ theme, mode }: { readonly theme: string; readonly mode: string }): ReadonlyArray<string> {
  return FAILING.get(`${theme}/${mode}`) ?? [];
}

describe(themeContrastSweep, () => {
  const root = document.documentElement;

  function render(): void {
    root.dataset['theme'] = 'frontier';
    root.dataset['mode'] = ColorMode.Dark;
  }

  afterEach(() => {
    delete root.dataset['theme'];
    delete root.dataset['mode'];

    for (const style of document.head.querySelectorAll('style')) {
      style.remove();
    }
  });

  it('checks every other combo once, with only the contrast rule', async () => {
    render();
    const run = vi.fn<ContrastRunner>().mockResolvedValue(results([]));

    await themeContrastSweep(story({ test: 'error' }), run);

    expect(run).toHaveBeenCalledTimes(THEMES.length * modeCount - 1);
    expect(run).toHaveBeenCalledWith('body', { runOnly: ['color-contrast'] });
  });

  it('names the theme, mode and element that fail', async () => {
    render();
    const run = vi.fn<ContrastRunner>().mockResolvedValue(results([]));

    for (const combo of combosToSweep({ theme: 'frontier', mode: ColorMode.Dark })) {
      run.mockResolvedValueOnce(results(violationsIn(combo)));
    }

    await expect(themeContrastSweep(story({ test: 'error' }), run)).rejects.toThrow('veil/light .badge');
  });

  it('puts the theme, mode and motion back after a pass', async () => {
    render();
    const run = vi.fn<ContrastRunner>().mockResolvedValue(results([]));

    await themeContrastSweep(story({ test: 'error' }), run);

    expect(root.dataset['theme']).toBe('frontier');
    expect(root.dataset['mode']).toBe(ColorMode.Dark);
    expect(document.head.querySelectorAll('style')).toHaveLength(0);
  });

  it('puts them back when axe throws', async () => {
    render();
    const run = vi.fn<ContrastRunner>().mockRejectedValue(new Error('axe crashed'));

    await expect(themeContrastSweep(story({ test: 'error' }), run)).rejects.toThrow('axe crashed');

    expect(root.dataset['theme']).toBe('frontier');
    expect(root.dataset['mode']).toBe(ColorMode.Dark);
    expect(document.head.querySelectorAll('style')).toHaveLength(0);
  });

  it('leaves the attributes absent when the story had none', async () => {
    const run = vi.fn<ContrastRunner>().mockResolvedValue(results([]));

    await themeContrastSweep(story({ test: 'error' }), run);

    expect(root.dataset['theme']).toBeUndefined();
    expect(root.dataset['mode']).toBeUndefined();
  });

  it('does not run axe for a story that is not swept', async () => {
    render();
    const run = vi.fn<ContrastRunner>().mockResolvedValue(results([]));

    await themeContrastSweep(story({ test: 'off' }), run);

    expect(run).not.toHaveBeenCalled();
  });
});
