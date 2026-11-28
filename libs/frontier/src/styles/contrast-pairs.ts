import { DamageTone } from '../lib/tokens';

/**
 * Foreground/background token pairs that must stay readable, checked in every theme × colour mode by
 * `bun run check:contrast` (tools/check-token-contrast.ts). Names are semantic tokens without `--fr-`.
 *
 * Ratios are WCAG 2 contrast, the measure axe applies in the story tests: 4.5:1 for text (1.4.3), 3:1 for
 * non-text such as the focus ring (1.4.11). `fg-disabled` has no pair: disabled text is exempt.
 *
 * Add a pair when a component puts a new foreground on a new background.
 */
const ContrastMinimum = { Text: 4.5, NonText: 3 } as const;

interface ContrastPair {
  readonly foreground: ReadonlyArray<string>;
  readonly background: ReadonlyArray<string>;
  readonly minimum: number;
}

export const SURFACES = ['surface-canvas', 'surface-base', 'surface-raised', 'surface-sunken', 'surface-overlay'];
const STATUSES = ['danger', 'success', 'warning', 'info'];
const ROLES = ['accent', ...STATUSES];
const FLASHES = ['celebrate', 'alarm'];
const RUNE_TIERS = ['rune-base', 'rune-greater', 'rune-major', 'rune-mythic'];

export const DAMAGE_TONES: ReadonlyArray<DamageTone> = Object.values(DamageTone);

export const CONTRAST_PAIRS: ReadonlyArray<ContrastPair> = [
  { foreground: ['fg-default', 'fg-muted', 'fg-subtle'], background: SURFACES, minimum: ContrastMinimum.Text },
  { foreground: ['fg-inverse'], background: ['surface-inverse'], minimum: ContrastMinimum.Text },
  // A combobox option's description, on the selected option's fill.
  { foreground: ['fg-subtle'], background: ['accent-subtle'], minimum: ContrastMinimum.Text },
  // Links, messages and status text sit on surfaces as well as on their own subtle fill.
  ...ROLES.map((role) => ({
    foreground: [`${role}-fg`],
    background: [`${role}-subtle`, ...SURFACES],
    minimum: ContrastMinimum.Text,
  })),
  // Solid fills (fr-button's primary and danger variants, fr-badge's solid tones), in every state.
  ...ROLES.map((role) => ({
    foreground: [`${role}-on-solid`],
    background: [`${role}-solid`, `${role}-solid-hover`, `${role}-solid-active`],
    minimum: ContrastMinimum.Text,
  })),
  // A cue button's text on its neutral fill and on its positive or negative fill.
  { foreground: ['cue-positive-fg'], background: ['surface-sunken', 'cue-positive-bg'], minimum: ContrastMinimum.Text },
  {
    foreground: ['cue-negative-fg'],
    background: ['surface-sunken', 'cue-negative-bg'],
    minimum: ContrastMinimum.Text,
  },
  // A roll's total and dice, coloured by damage type, on the surfaces and the toast.
  { foreground: DAMAGE_TONES.map((tone) => `damage-${tone}`), background: SURFACES, minimum: ContrastMinimum.Text },
  // A screen flash's wash and a toast's edge, on the surfaces.
  { foreground: FLASHES, background: SURFACES, minimum: ContrastMinimum.Text },
  // A rune gem's glyph in its tier colour on the gem's dark fill, and the outline against the surfaces it sits on.
  { foreground: RUNE_TIERS, background: ['surface-base'], minimum: ContrastMinimum.Text },
  { foreground: RUNE_TIERS, background: SURFACES, minimum: ContrastMinimum.NonText },
  { foreground: ['line-focus'], background: SURFACES, minimum: ContrastMinimum.NonText },
];

/**
 * The elevation ladder, from the page up: each level reads against the one below by its fill, without a shadow. In
 * dark mode a level is lighter than the one below; in light mode it is lighter too (canvas the darkest, overlay the
 * lightest). `sunken` is an inset below the page, so it is not a rung.
 */
export const LEVEL_LADDER: ReadonlyArray<string> = [
  'surface-canvas',
  'surface-base',
  'surface-raised',
  'surface-overlay',
];

/** The least lightness (oklch L, 0 to 1) each level gains on the one below. Light mode's range is shorter. */
export const LEVEL_SEPARATION = { dark: 0.04, light: 0.02 } as const;
