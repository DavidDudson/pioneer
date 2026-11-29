import type { ValueOf } from '@pioneer/shared/kernel';

/** The group a theme sits in on the theme menu. */
export const ThemeFamily = { Core: 'core', Environment: 'environment' } as const;

export type ThemeFamily = ValueOf<typeof ThemeFamily>;

/** One registered theme: its `data-theme` name, its menu group and the message key of its name. */
export interface ThemeEntry {
  readonly name: string;
  readonly family: ThemeFamily;
  readonly label: string;
}

/**
 * Every theme, in menu order. A theme is its file in `styles/themes/` (hue and chroma parameters, nothing else), its
 * `@import` in the entry stylesheet, its name in the allow-list of `apps/web/src/index.html`'s boot script and one entry
 * here plus one `frontier.theme.*` message; `tools/theme-registry.test.ts` fails when any of them is missing. The
 * contrast gate, the theme store, Storybook and the theme menu all read this list, so none of them changes.
 */
export const THEMES = [
  { name: 'frontier', family: ThemeFamily.Core, label: 'frontier.theme.frontier' },
  { name: 'veil', family: ThemeFamily.Core, label: 'frontier.theme.veil' },
] as const satisfies ReadonlyArray<ThemeEntry>;

type RegisteredTheme = (typeof THEMES)[number];

/** Visual themes, keyed by capitalised name (`Theme.Veil`). Each supports both colour modes. */
// SAFETY: `Object.fromEntries` types its result as an index signature; the keys are exactly the capitalised names of THEMES.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the mapped type below is that same set of keys, and the registry test pins it.
export const Theme = Object.fromEntries(
  THEMES.map(({ name }) => [name.charAt(0).toUpperCase() + name.slice(1), name]),
) as { readonly [Entry in RegisteredTheme as Capitalize<Entry['name']>]: Entry['name'] };

export type Theme = ValueOf<typeof Theme>;

/** Colour mode. Dark is the default; light is opt-in. */
export const ColorMode = { Dark: 'dark', Light: 'light' } as const;

export type ColorMode = ValueOf<typeof ColorMode>;

/** What the viewer picked: a theme, or `dynamic`, which follows the open campaign's or character's theme. */
const DYNAMIC_THEME = 'dynamic';
export const ThemeChoice = { ...Theme, Dynamic: DYNAMIC_THEME } as const;

export type ThemeChoice = ValueOf<typeof ThemeChoice>;

/** What the viewer picked for colour mode: a mode, or `system`, which follows the device. */
const SYSTEM_MODE = 'system';
export const ModeChoice = { ...ColorMode, System: SYSTEM_MODE } as const;

export type ModeChoice = ValueOf<typeof ModeChoice>;
