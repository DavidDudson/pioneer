import type { ValueOf } from '@pioneer/shared/kernel';

import { DamageTone } from '../lib/tokens';

/**
 * Foreground/background token pairs that must stay readable, checked in every theme × colour mode by
 * `bun run check:contrast` (tools/check-token-contrast.ts). Names are semantic tokens without `--fr-`.
 *
 * Each pair has a use, and a use has two minimums, both of which it must reach. The WCAG 2 ratio is what axe applies
 * in the story tests: 4.5:1 for text (1.4.3), 3:1 for non-text such as the focus ring (1.4.11). APCA Lc (the
 * WCAG 3 draft's measure) flags pairs that pass on ratio but read poorly, as thin serif text on dark does; its
 * levels are the simple ones for 16px text (body 75, other text 60, large or bold 45) and 30 for non-text.
 * `fg-disabled` has no pair: disabled text is exempt.
 *
 * Add a pair when a component puts a new foreground on a new background.
 */
export const ContrastUse = {
  BodyText: 'body-text',
  UiText: 'ui-text',
  LargeText: 'large-text',
  NonText: 'non-text',
} as const;

export type ContrastUse = ValueOf<typeof ContrastUse>;

/** The minimums of each use: the WCAG 2 ratio and the absolute APCA Lc. */
export const CONTRAST_MINIMUMS: Readonly<Record<ContrastUse, { readonly ratio: number; readonly lc: number }>> = {
  [ContrastUse.BodyText]: { ratio: 4.5, lc: 75 },
  [ContrastUse.UiText]: { ratio: 4.5, lc: 60 },
  [ContrastUse.LargeText]: { ratio: 4.5, lc: 45 },
  [ContrastUse.NonText]: { ratio: 3, lc: 30 },
};

interface ContrastPair {
  readonly foreground: ReadonlyArray<string>;
  readonly background: ReadonlyArray<string>;
  readonly minimum: number;
  readonly minimumLc: number;
}

const pair = (
  use: ContrastUse,
  foreground: ReadonlyArray<string>,
  background: ReadonlyArray<string>,
): ContrastPair => ({
  foreground,
  background,
  minimum: CONTRAST_MINIMUMS[use].ratio,
  minimumLc: CONTRAST_MINIMUMS[use].lc,
});

export const SURFACES = ['surface-canvas', 'surface-base', 'surface-raised', 'surface-sunken', 'surface-overlay'];
const STATUSES = ['danger', 'success', 'warning', 'info'];
const ROLES = ['accent', ...STATUSES];
const FLASHES = ['celebrate', 'alarm'];
const RUNE_TIERS = ['rune-base', 'rune-greater', 'rune-major', 'rune-mythic'];

export const DAMAGE_TONES: ReadonlyArray<DamageTone> = Object.values(DamageTone);

export const CONTRAST_PAIRS: ReadonlyArray<ContrastPair> = [
  pair(ContrastUse.BodyText, ['fg-default'], SURFACES),
  // Captions and hints are small text, but not running prose.
  pair(ContrastUse.UiText, ['fg-muted', 'fg-subtle'], SURFACES),
  pair(ContrastUse.BodyText, ['fg-inverse'], ['surface-inverse']),
  // A combobox option's description, on the selected option's fill.
  pair(ContrastUse.UiText, ['fg-subtle'], ['accent-subtle']),
  // Links, messages and status text sit on surfaces as well as on their own subtle fill.
  ...ROLES.map((role) => pair(ContrastUse.UiText, [`${role}-fg`], [`${role}-subtle`, ...SURFACES])),
  // Solid fills (fr-button's primary and danger variants, fr-badge's solid tones), in every state.
  ...ROLES.map((role) =>
    pair(ContrastUse.UiText, [`${role}-on-solid`], [`${role}-solid`, `${role}-solid-hover`, `${role}-solid-active`]),
  ),
  // A cue button's text on its neutral fill and on its positive or negative fill.
  pair(ContrastUse.UiText, ['cue-positive-fg'], ['surface-sunken', 'cue-positive-bg']),
  pair(ContrastUse.UiText, ['cue-negative-fg'], ['surface-sunken', 'cue-negative-bg']),
  // A roll's total and dice, coloured by damage type, on the surfaces and the toast: large figures.
  pair(
    ContrastUse.LargeText,
    DAMAGE_TONES.map((tone) => `damage-${tone}`),
    SURFACES,
  ),
  // A natural 1 or 20's numeral and a toast's edge, on the surfaces.
  pair(ContrastUse.LargeText, FLASHES, SURFACES),
  // A rune gem's glyph in its tier colour on the gem's dark fill, and the outline against the surfaces it sits on.
  pair(ContrastUse.UiText, RUNE_TIERS, ['surface-base']),
  pair(ContrastUse.NonText, RUNE_TIERS, SURFACES),
  pair(ContrastUse.NonText, ['line-focus'], SURFACES),
];

/** Surface levels from the page up, each lighter than the one below. `sunken` is an inset, not a rung. */
export const LEVEL_LADDER: ReadonlyArray<string> = [
  'surface-canvas',
  'surface-base',
  'surface-raised',
  'surface-overlay',
];

/** The least lightness (oklch L, 0 to 1) each level gains on the one below. Light mode's range is shorter. */
export const LEVEL_SEPARATION = { dark: 0.04, light: 0.02 } as const;
