import { ChangeDetectionStrategy, Component, computed, inject, InjectionToken } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  Button,
  Dropdown,
  DropdownGroup,
  Stack,
  ThemeChoice,
  ThemeFamily,
  THEMES,
  ThemeStore,
} from '@pioneer/frontier';
import type { ThemeEntry } from '@pioneer/frontier';

/** The themes the menu offers. The registry by default; a spec swaps it to show a family the registry does not have yet. */
export const THEME_REGISTRY = new InjectionToken<ReadonlyArray<ThemeEntry>>('THEME_REGISTRY', {
  factory: (): ReadonlyArray<ThemeEntry> => THEMES,
});

const DYNAMIC_LABEL = 'shell.appearance.themes.dynamic';

/** The heading of each family's group. The leading group, with Dynamic, has none. */
const FAMILY_HEADING: Readonly<Record<ThemeFamily, string | undefined>> = {
  [ThemeFamily.Core]: undefined,
  [ThemeFamily.Environment]: 'frontier.theme.family.environment',
};

interface ThemeOption {
  readonly choice: string;
  /** Message key of the option's name. */
  readonly label: string;
}

interface ThemeGroup {
  readonly family: ThemeFamily;
  /** Message key of the group's heading; `undefined` for a group without one. */
  readonly heading: string | undefined;
  readonly options: ReadonlyArray<ThemeOption>;
}

function isThemeChoice(value: string): value is ThemeChoice {
  return Object.values<string>(ThemeChoice).includes(value);
}

/**
 * The theme dropdown. Dynamic, the default, follows the open campaign's or character's theme and falls back to
 * Frontier; the others fix it. Themes are grouped by family, Dynamic leading the core group, and a family with no
 * themes shows no group.
 */
@Component({
  selector: 'pio-theme-menu',
  imports: [Button, Dropdown, DropdownGroup, Stack, TranslocoPipe],
  templateUrl: './theme-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeMenu {
  protected readonly appearance = inject(ThemeStore);
  readonly #registry = inject(THEME_REGISTRY);
  protected readonly groups: ReadonlyArray<ThemeGroup> = Object.values(ThemeFamily)
    .map((family) => ({
      family,
      heading: FAMILY_HEADING[family],
      options: [
        ...(family === ThemeFamily.Core ? [{ choice: ThemeChoice.Dynamic, label: DYNAMIC_LABEL }] : []),
        ...this.#registry
          .filter((entry) => entry.family === family)
          .map(({ name, label }) => ({ choice: name, label })),
      ],
    }))
    .filter(({ options }) => options.length > 0);
  protected readonly current = computed(
    () =>
      this.groups.flatMap(({ options }) => options).find((option) => option.choice === this.appearance.choice())
        ?.label ?? DYNAMIC_LABEL,
  );

  protected choose(choice: string): void {
    if (isThemeChoice(choice)) {
      this.appearance.choice.set(choice);
    }
  }
}
