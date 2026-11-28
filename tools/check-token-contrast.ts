/**
 * Fails when a declared foreground/background token pair (libs/frontier/src/styles/contrast-pairs.ts) is
 * below its WCAG 2 contrast minimum in any theme × colour mode. The stylesheets are the ones frontier.css
 * imports, in its order, so the cascade matches the browser's.
 */
import path from 'node:path';

import { parse } from 'postcss';

import { ColorMode, Theme } from '../libs/frontier/src/lib/theme/theme.ts';
import {
  CONTRAST_PAIRS,
  DAMAGE_TONES,
  LEVEL_LADDER,
  LEVEL_SEPARATION,
} from '../libs/frontier/src/styles/contrast-pairs.ts';
import { closePairs } from './colour-separability.ts';
import { cascade, parseTokenRules, resolveToken } from './token-cascade.ts';
import { ladderShortfalls, measurePairs, oklchToLinearRgb } from './token-contrast.ts';

const DISTANCE_DIGITS = 3;
const ENTRY = 'libs/frontier/src/styles/frontier.css';
const RELATIVE_IMPORT = /^['"](?<target>\.{1,2}\/[^'"]+)['"]$/u;

/** Imports that hold no tokens. Any other import must be a plain relative path, so no stylesheet is missed. */
const PACKAGE_IMPORT = /^['"]tailwindcss['"]/u;

const LEVEL_DIGITS = 3;

const entryCss = await Bun.file(ENTRY).text();
const importPaths: Array<string> = [];

parse(entryCss).walkAtRules('import', (rule) => {
  if (PACKAGE_IMPORT.test(rule.params)) {
    return;
  }

  const target = RELATIVE_IMPORT.exec(rule.params.trim())?.groups?.['target'];

  if (target === undefined) {
    throw new Error(`${ENTRY}: @import ${rule.params} is not a relative '<path>.css' this check can follow`);
  }

  importPaths.push(path.join(path.dirname(ENTRY), target));
});

const stylesheets = await Promise.all(importPaths.map(async (file) => Bun.file(file).text()));
const rules = parseTokenRules([...stylesheets, entryCss]);

// The default theme is plain :root; every other theme without a rule of its own would pass as the default.
// Widened to `string` so the comparison stays valid while the default is the only theme.
const DEFAULT_THEME: string = Theme.Frontier;

const unstyled = Object.values(Theme).filter(
  (theme) =>
    theme !== DEFAULT_THEME &&
    !rules.some(({ conditions }) => conditions.some(({ name, value }) => name === 'data-theme' && value === theme)),
);

if (unstyled.length > 0) {
  throw new Error(`Themes with no [data-theme] rule in ${ENTRY}'s imports: ${unstyled.join(', ')}`);
}

const contrastFailures = Object.values(Theme).flatMap((theme) =>
  Object.values(ColorMode).flatMap((mode) =>
    measurePairs(cascade(rules, { 'data-theme': theme, 'data-mode': mode }), CONTRAST_PAIRS)
      .filter(({ ratio, minimum }) => ratio < minimum)
      .map(
        ({ foreground, background, ratio, minimum }) =>
          `${theme} ${mode}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1, needs ${minimum}:1`,
      ),
  ),
);

const separationFailures = Object.values(Theme).flatMap((theme) =>
  Object.values(ColorMode).flatMap((mode) =>
    ladderShortfalls(
      cascade(rules, { 'data-theme': theme, 'data-mode': mode }),
      LEVEL_LADDER,
      LEVEL_SEPARATION[mode],
    ).map(
      ({ lower, upper, step }) =>
        `${theme} ${mode}: ${upper} is ${step.toFixed(LEVEL_DIGITS)} lighter than ${lower}, needs ${LEVEL_SEPARATION[mode]}`,
    ),
  ),
);

const failures = [...contrastFailures, ...separationFailures];

if (failures.length > 0) {
  throw new Error(`Token pairs below their contrast or level-separation minimum:\n- ${failures.join('\n- ')}`);
}

// Damage types are told apart by colour as well as by name, so no two may blur together for a colour-blind viewer.
const blurred = Object.values(Theme).flatMap((theme) =>
  Object.values(ColorMode).flatMap((mode) => {
    const tokens = cascade(rules, { 'data-theme': theme, 'data-mode': mode });

    const colours = DAMAGE_TONES.map((tone) => ({
      name: tone,
      colour: oklchToLinearRgb(resolveToken(tokens, `--fr-damage-${tone}`)),
    }));

    return closePairs(colours).map(
      ({ first, second, vision, distance }) =>
        `${theme} ${mode}: damage-${first} and damage-${second} are ${distance.toFixed(DISTANCE_DIGITS)} apart in ${vision} vision`,
    );
  }),
);

if (blurred.length > 0) {
  throw new Error(`Damage colours too close to tell apart:\n- ${blurred.join('\n- ')}`);
}
