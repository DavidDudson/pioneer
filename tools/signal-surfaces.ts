import { readFileSync } from 'node:fs';

import type { ColorMode } from '../libs/frontier/src/lib/theme/theme.ts';
import { Theme } from '../libs/frontier/src/lib/theme/theme.ts';
import { SURFACES } from '../libs/frontier/src/styles/contrast-pairs.ts';
import { cascade, parseTokenRules, resolveToken } from './token-cascade.ts';
import type { LinearRgb } from './token-contrast.ts';
import { oklchToLinearRgb } from './token-contrast.ts';

const STYLES = 'libs/frontier/src/styles/';

/** The sheets that define the surfaces; the generated signal colours are not among them. */
const SURFACE_SHEETS = ['primitives.color.css', 'themes/frontier.css', 'semantic.css'];

/** Every surface of the default theme in one mode, as the colours signal text has to read against. */
export const readSurfaces = (mode: ColorMode): Array<LinearRgb> => {
  const rules = parseTokenRules(SURFACE_SHEETS.map((file) => readFileSync(STYLES + file, 'utf8')));
  const tokens = cascade(rules, { 'data-theme': Theme.Frontier, 'data-mode': mode });

  return SURFACES.map((surface) => oklchToLinearRgb(resolveToken(tokens, `--fr-${surface}`)));
};
