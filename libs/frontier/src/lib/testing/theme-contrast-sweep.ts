import axe from 'axe-core';
import type { AxeResults, ContextObject, RunOptions } from 'axe-core';

import { ColorMode, THEMES } from '../theme/theme';

/** One theme and colour mode pair, as the `data-theme` and `data-mode` attributes on `<html>`. */
export interface ThemeCombo {
  readonly theme: string;
  readonly mode: string;
}

/** What the sweep reads of a story after it ran: its a11y parameter and view mode. */
export interface SweepStory {
  readonly parameters: {
    readonly a11y?: {
      readonly disable?: boolean;
      readonly test?: string;
      readonly context?: ContextObject | string;
      readonly config?: { readonly rules?: ReadonlyArray<{ readonly id?: string; readonly enabled?: boolean }> };
    };
  };
  readonly viewMode?: string;
}

const CONTRAST_RULE = 'color-contrast';

/** Stops transitions and animations, so a colour read right after a theme switch is the final one, not a blend. */
const FREEZE_MOTION = '*, *::before, *::after { transition: none !important; animation: none !important; }';

/** Every registered theme in both colour modes. Built from `THEMES`, so a new theme joins with no list to edit. */
export function allCombos(): ReadonlyArray<ThemeCombo> {
  return THEMES.flatMap(({ name }) => Object.values(ColorMode).map((mode) => ({ theme: name, mode })));
}

/** Every combo except the one the story's own axe pass already checked. */
export function combosToSweep(already: ThemeCombo): ReadonlyArray<ThemeCombo> {
  return allCombos().filter(({ theme, mode }) => theme !== already.theme || mode !== already.mode);
}

/**
 * Whether the sweep checks this story: the same stories the a11y addon checks, and not one that turned the contrast
 * rule off (forced colours does, because the user's palette sets contrast there, not frontier's tokens).
 */
export function isSwept(story: SweepStory): boolean {
  const { a11y } = story.parameters;
  const contrastOff = a11y?.config?.rules?.some(({ id, enabled }) => id === CONTRAST_RULE && enabled === false);

  return story.viewMode === 'story' && a11y?.disable !== true && a11y?.test === 'error' && contrastOff !== true;
}

function describeFailures({ violations }: AxeResults, combo: ThemeCombo): ReadonlyArray<string> {
  return violations.flatMap(({ nodes }) =>
    nodes.map(
      ({ target, failureSummary }) => `${combo.theme}/${combo.mode} ${target.join(' ')}: ${failureSummary ?? ''}`,
    ),
  );
}

const CONTRAST_ONLY: RunOptions = { runOnly: [CONTRAST_RULE] };

/** Runs the contrast rule in each combo on the shared document, one at a time, and says where it fails. */
async function failuresIn(
  root: HTMLElement,
  combos: ReadonlyArray<ThemeCombo>,
  target: ContextObject | string,
): Promise<ReadonlyArray<string>> {
  const failures: Array<string> = [];

  for (const combo of combos) {
    root.dataset['theme'] = combo.theme;
    root.dataset['mode'] = combo.mode;
    // oxlint-disable-next-line no-await-in-loop -- axe runs on the shared document, one combo at a time.
    failures.push(...describeFailures(await axe.run(target, CONTRAST_ONLY), combo));
  }

  return failures;
}

/** Freezes motion on the page and returns what undoes it, so a colour read after a switch is the final one. */
function freezeMotion(): () => void {
  const freeze = document.createElement('style');
  freeze.textContent = FREEZE_MOTION;
  document.head.append(freeze);

  return () => {
    freeze.remove();
  };
}

/** Sweeps the combos the story did not render in, then puts the page's theme and mode back. */
async function sweepAndRestore(target: ContextObject | string): Promise<ReadonlyArray<string>> {
  const root = document.documentElement;
  const original: ThemeCombo = { theme: root.dataset['theme'] ?? '', mode: root.dataset['mode'] ?? '' };
  const unfreeze = freezeMotion();

  try {
    return await failuresIn(root, combosToSweep(original), target);
  } finally {
    root.dataset['theme'] = original.theme;
    root.dataset['mode'] = original.mode;
    unfreeze();
  }
}

/**
 * An `afterEach` story annotation that checks colour contrast in every theme and mode a story did not render in. The
 * addon's axe pass has covered the story's own theme and mode by then. The markup does not change between themes, only
 * the palette, so the sweep switches the attributes on `<html>` and runs axe's `color-contrast` rule alone: no second
 * render, no second `play`. Register it beside the addon's `afterEach` in a library's `vitest.setup.ts`.
 */
export async function themeContrastSweep(story: SweepStory): Promise<void> {
  if (!isSwept(story)) {
    return;
  }

  const failures = await sweepAndRestore(story.parameters.a11y?.context ?? 'body');

  if (failures.length > 0) {
    throw new Error(`Colour contrast fails outside the story's own theme and mode:\n${failures.join('\n')}`);
  }
}
