import type { ValueOf } from '@pioneer/shared/kernel';

/** The group a theme sits in on the theme menu. */
export const ThemeFamily = { Core: 'core', Environment: 'environment' } as const;

export type ThemeFamily = ValueOf<typeof ThemeFamily>;

/** One registered theme: its `data-theme` name, its menu group and the message key of its name (`labelKey`). */
export interface ThemeEntry {
  readonly name: string;
  readonly family: ThemeFamily;
  readonly labelKey: string;
}

/** Every theme, in menu order. The theme store, Storybook, the contrast gate and the theme menu read this list. */
export const THEMES = [
  { name: 'frontier', family: ThemeFamily.Core, labelKey: 'frontier.theme.frontier' },
  { name: 'veil', family: ThemeFamily.Core, labelKey: 'frontier.theme.veil' },
  { name: 'desert', family: ThemeFamily.Environment, labelKey: 'frontier.theme.desert' },
  { name: 'arctic', family: ThemeFamily.Environment, labelKey: 'frontier.theme.arctic' },
  { name: 'mountain', family: ThemeFamily.Environment, labelKey: 'frontier.theme.mountain' },
  { name: 'plains', family: ThemeFamily.Environment, labelKey: 'frontier.theme.plains' },
  { name: 'tide', family: ThemeFamily.Environment, labelKey: 'frontier.theme.tide' },
  { name: 'cirrus', family: ThemeFamily.Environment, labelKey: 'frontier.theme.cirrus' },
  { name: 'swamp', family: ThemeFamily.Environment, labelKey: 'frontier.theme.swamp' },
  { name: 'underground', family: ThemeFamily.Environment, labelKey: 'frontier.theme.underground' },
  { name: 'forest', family: ThemeFamily.Environment, labelKey: 'frontier.theme.forest' },
  { name: 'jungle', family: ThemeFamily.Environment, labelKey: 'frontier.theme.jungle' },
] as const satisfies ReadonlyArray<ThemeEntry>;

type RegisteredTheme = (typeof THEMES)[number];

/** Visual themes, keyed by capitalised name (`Theme.Veil`). Each supports both colour modes. */
// SAFETY: `Object.fromEntries` types its result as an index signature; the keys are exactly the capitalised names of THEMES.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the asserted type is that same set of keys.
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
