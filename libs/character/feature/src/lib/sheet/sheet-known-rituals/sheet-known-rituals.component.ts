import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CharacterPatchField } from '@pioneer/character/domain';
import { AsyncButton, ItemActions, ItemContent, List, ListItem, Stack, Text } from '@pioneer/frontier';
import type { SelectOption } from '@pioneer/frontier';
import { ContentId, ContentKind } from '@pioneer/rules/sdk';
import { OptionPicker } from '@pioneer/rules/ui';

import { CharacterStore } from '../../data/character-store';
import { injectContentRegistry } from '../../data/content-registry-query';
import { SheetConfigurationState } from '../sheet-configuration/sheet-configuration-state';
import { contentOfKind, heldViews, unheldChoices } from '../sheet-held-content';
import type { HeldView, NamedContent } from '../sheet-held-content';

/**
 * The rituals the character knows (#516): Learn puts one from the loaded content on the build, Forget takes it off. The
 * list the sheet shows beside the spells is `pio-sheet-rituals`.
 */
@Component({
  selector: 'pio-sheet-known-rituals',
  imports: [AsyncButton, ItemActions, ItemContent, List, ListItem, OptionPicker, Stack, Text, TranslocoPipe],
  templateUrl: './sheet-known-rituals.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetKnownRituals {
  readonly #store = inject(CharacterStore);
  readonly #configuration = inject(SheetConfigurationState);
  /** The rituals are named and offered only in the configuration drawer, so they load when it opens. */
  readonly #registry = injectContentRegistry([ContentKind.Ritual], () => this.#configuration.open());

  readonly #known = computed(() => this.#store.selected()?.document.build.rituals ?? []);
  readonly #options = computed((): ReadonlyArray<NamedContent> => {
    const registry = this.#registry.data();

    return registry === undefined ? [] : contentOfKind(registry, ContentKind.Ritual);
  });

  /** The ritual picked to learn. */
  protected readonly picked = signal<string | undefined>(undefined);

  protected readonly rituals = computed((): ReadonlyArray<HeldView> => heldViews(this.#known(), this.#options()));
  protected readonly choices = computed((): ReadonlyArray<SelectOption<string>> =>
    unheldChoices(this.#known(), this.#options()),
  );

  protected readonly learn = async (): Promise<void> => {
    const picked = this.picked();

    if (picked === undefined) {
      return;
    }

    await this.#store.patch({ field: CharacterPatchField.AddRitual, ritual: ContentId.parse(picked) });
    this.picked.set(undefined);
  };

  protected readonly forget = (ritual: ContentId) => async (): Promise<void> =>
    this.#store.patch({ field: CharacterPatchField.RemoveRitual, ritual });
}
