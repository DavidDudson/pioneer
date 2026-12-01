import axe from 'axe-core';
import type { AxeResults, ContextObject, RunOptions } from 'axe-core';

import { ColorMode, THEMES } from '../theme/theme';

/** One theme and colour mode pair, as the `data-theme` and `data-mode` attributes on `<html>`. */
export interface ThemeCombo {
  readonly theme: string;
  readonly mode: string;
}

/** The `a11y` story parameter, as far as the sweep reads it. */
export interface A11yParameter {
  readonly disable?: boolean;
  readonly test?: 'error' | 'todo' | 'off';
  readonly context?: ContextObject | string;
  readonly config?: { readonly rules?: ReadonlyArray<{ readonly id?: string; readonly enabled?: boolean }> };
  readonly options?: { readonly rules?: Readonly<Record<string, { readonly enabled?: boolean }>> };
}

/** What the sweep reads of a story after it ran: its a11y parameter and view mode. */
export interface SweepStory {
  readonly parameters: { readonly a11y?: A11yParameter };
  readonly viewMode?: string;
}

const CONTRAST_RULE = 'color-contrast';

/** Stops transitions and animations, so a colour read right after a theme switch is the final one, not a blend. */
const FREEZE_MOTION = '*, *::before, *::after { transition: none !important; animation: none !important; }';

/** Every registered theme in both colour modes. Built from `THEMES`, so a new theme joins with no list to edit. */
export function allCombos(): ReadonlyArray<ThemeCombo> {
  return THEMES.flatMap(({ name }) => Object.values(ColorMode).map((mode) => ({ theme: name, mode })));
}

/** Every combo except the one the story rendered in, which the addon's axe pass checks. */
export function combosToSweep(rendered: ThemeCombo): ReadonlyArray<ThemeCombo> {
  return allCombos().filter(({ theme, mode }) => theme !== rendered.theme || mode !== rendered.mode);
}

/**
 * Whether the sweep checks this story: the same stories the a11y addon checks, and not one that turned the contrast
 * rule off (forced colours does, because the user's palette sets contrast there, not frontier's tokens).
 */
export function isSwept(story: SweepStory): boolean {
  const { a11y } = story.parameters;
  const configOff = a11y?.config?.rules?.some(({ id, enabled }) => id === CONTRAST_RULE && enabled === false);
  const optionsOff = a11y?.options?.rules?.[CONTRAST_RULE]?.enabled === false;

  return (
    story.viewMode === 'story' && a11y?.disable !== true && a11y?.test === 'error' && configOff !== true && !optionsOff
  );
}

function describeFailures({ violations }: AxeResults, combo: ThemeCombo): ReadonlyArray<string> {
  return violations.flatMap(({ nodes }) =>
    nodes.map(
      ({ target, failureSummary }) => `${combo.theme}/${combo.mode} ${target.join(' ')}: ${failureSummary ?? ''}`,
    ),
  );
}

const CONTRAST_ONLY: RunOptions = { runOnly: [CONTRAST_RULE] };

/** Runs axe on the page. Injected only so a spec can stub it. */
export type ContrastRunner = (target: ContextObject | string, options: RunOptions) => Promise<AxeResults>;

const runAxe: ContrastRunner = async (target, options) => axe.run(target, options);

/** Runs the contrast rule in each combo on the shared document, one at a time, and says where it fails. */
async function failuresIn(
  root: HTMLElement,
  combos: ReadonlyArray<ThemeCombo>,
  check: () => Promise<AxeResults>,
): Promise<ReadonlyArray<string>> {
  const failures: Array<string> = [];

  for (const combo of combos) {
    root.dataset['theme'] = combo.theme;
    root.dataset['mode'] = combo.mode;
    // oxlint-disable-next-line no-await-in-loop -- axe runs on the shared document, one combo at a time.
    failures.push(...describeFailures(await check(), combo));
  }

  return failures;
}

/** Freezes motion on the page and returns what undoes it. */
function freezeMotion(): () => void {
  const freeze = document.createElement('style');
  freeze.textContent = FREEZE_MOTION;
  document.head.append(freeze);

  return () => {
    freeze.remove();
  };
}

/** Sweeps the combos the story did not render in, then puts the page's theme and mode back. */
async function sweepAndRestore(target: ContextObject | string, run: ContrastRunner): Promise<ReadonlyArray<string>> {
  const root = document.documentElement;
  const { theme, mode } = root.dataset;
  const unfreeze = freezeMotion();

  try {
    return await failuresIn(root, combosToSweep({ theme: theme ?? '', mode: mode ?? '' }), async () =>
      run(target, CONTRAST_ONLY),
    );
  } finally {
    restore(root, 'data-theme', theme);
    restore(root, 'data-mode', mode);
    unfreeze();
  }
}

/** Puts a `data-*` attribute back as it was, absent included. */
function restore(root: HTMLElement, attribute: 'data-theme' | 'data-mode', value: string | undefined): void {
  if (value === undefined) {
    root.removeAttribute(attribute);
  } else {
    root.setAttribute(attribute, value);
  }
}

/**
 * An `afterEach` story annotation that checks colour contrast in every theme and mode the story did not render in,
 * with no second render or `play`. List it before the a11y addon's `afterEach`: Storybook runs the list in reverse, so
 * the addon checks the story's own theme first and a failure here cannot hide its result.
 */
export async function themeContrastSweep(story: SweepStory, run: ContrastRunner = runAxe): Promise<void> {
  if (!isSwept(story)) {
    return;
  }

  const failures = await sweepAndRestore(story.parameters.a11y?.context ?? 'body', run);

  if (failures.length > 0) {
    throw new Error(`Colour contrast fails outside the story's own theme and mode:\n${failures.join('\n')}`);
  }
}
