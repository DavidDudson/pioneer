import type { AxeResults, ContextObject, RunOptions } from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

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

interface AxeCall {
  readonly target: ContextObject | string;
  readonly options: RunOptions;
  readonly combo: string;
}

interface FakeAxe {
  readonly run: ContrastRunner;
  readonly calls: Array<AxeCall>;
}

interface FakeAxeOptions {
  readonly failing?: Failing;
  readonly crash?: Error;
}

/** Where the stubbed axe finds a violation, by `theme/mode`. */
type Failing = ReadonlyMap<string, ReadonlyArray<string>>;

/** A runner that notes where the sweep had put the page when it ran, then finds the violations `failing` names or crashes. */
function fakeAxe({ failing = new Map(), crash }: FakeAxeOptions = {}): FakeAxe {
  const calls: Array<AxeCall> = [];

  const run: ContrastRunner = async (target, options) => {
    const combo = `${document.documentElement.dataset['theme']}/${document.documentElement.dataset['mode']}`;
    calls.push({ target, options, combo });

    if (crash !== undefined) {
      throw crash;
    }

    return results(failing.get(combo) ?? []);
  };

  return { run, calls };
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
    const { run, calls } = fakeAxe();

    await themeContrastSweep(story({ test: 'error' }), run);

    const combos = calls.map(({ combo }) => combo);
    expect(new Set(combos).size).toBe(THEMES.length * modeCount - 1);
    expect(combos).toHaveLength(THEMES.length * modeCount - 1);
    expect(combos).not.toContain(`frontier/${ColorMode.Dark}`);
    expect(calls.map(({ target, options }) => ({ target, options }))).toStrictEqual(
      combos.map(() => ({ target: 'body', options: { runOnly: ['color-contrast'] } })),
    );
  });

  it('names the theme, mode and element that fail', async () => {
    render();

    const failing = new Map([['veil/light', ['.badge']]]);

    await expect(themeContrastSweep(story({ test: 'error' }), fakeAxe({ failing }).run)).rejects.toThrow(
      'veil/light .badge',
    );
  });

  it('puts the theme, mode and motion back after a pass', async () => {
    render();

    await themeContrastSweep(story({ test: 'error' }), fakeAxe().run);

    expect(root.dataset['theme']).toBe('frontier');
    expect(root.dataset['mode']).toBe(ColorMode.Dark);
    expect(document.head.querySelectorAll('style')).toHaveLength(0);
  });

  it('puts them back when axe throws', async () => {
    render();

    const crashing = fakeAxe({ crash: new Error('axe crashed') });

    await expect(themeContrastSweep(story({ test: 'error' }), crashing.run)).rejects.toThrow('axe crashed');

    expect(root.dataset['theme']).toBe('frontier');
    expect(root.dataset['mode']).toBe(ColorMode.Dark);
    expect(document.head.querySelectorAll('style')).toHaveLength(0);
  });

  it('leaves the attributes absent when the story had none', async () => {
    await themeContrastSweep(story({ test: 'error' }), fakeAxe().run);

    expect(root.dataset['theme']).toBeUndefined();
    expect(root.dataset['mode']).toBeUndefined();
  });

  it('does not run axe for a story that is not swept', async () => {
    render();
    const { run, calls } = fakeAxe();

    await themeContrastSweep(story({ test: 'off' }), run);

    expect(calls).toStrictEqual([]);
  });
});
