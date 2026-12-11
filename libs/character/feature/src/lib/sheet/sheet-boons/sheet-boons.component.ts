import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CharacterPatchField } from '@pioneer/character/domain';
import { AsyncButton, ItemActions, ItemContent, List, ListItem, Stack, Text } from '@pioneer/frontier';
import type { SelectOption } from '@pioneer/frontier';
import { ContentId } from '@pioneer/rules/sdk';
import { OptionPicker } from '@pioneer/rules/ui';

import { CharacterStore } from '../../data/character-store';
import { injectContentRegistry } from '../../data/content-registry-query';
import { EFFECT_CONTENT_KINDS, effectOptions } from '../sheet-effects';
import type { EffectOption } from '../sheet-effects';
import { heldViews, unheldChoices } from '../sheet-held-content';
import type { HeldView } from '../sheet-held-content';

/**
 * The permanent boons the character carries (#511): effects whose rules stay in play for good, such as Harvestman's
 * Blessing. Add puts one from the loaded content on the build; Remove takes it off.
 */
@Component({
  selector: 'pio-sheet-boons',
  imports: [AsyncButton, ItemActions, ItemContent, List, ListItem, OptionPicker, Stack, Text, TranslocoPipe],
  templateUrl: './sheet-boons.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetBoons {
  readonly #store = inject(CharacterStore);
  readonly #registry = injectContentRegistry(EFFECT_CONTENT_KINDS);

  readonly #held = computed(() => this.#store.selected()?.document.build.boons ?? []);
  readonly #options: Signal<ReadonlyArray<EffectOption>> = computed(() => {
    const registry = this.#registry.data();

    return registry === undefined ? [] : effectOptions(registry);
  });

  /** The effect picked to add as a boon. */
  protected readonly picked = signal<string | undefined>(undefined);

  protected readonly boons = computed((): ReadonlyArray<HeldView> => heldViews(this.#held(), this.#options()));
  protected readonly choices = computed((): ReadonlyArray<SelectOption<string>> =>
    unheldChoices(this.#held(), this.#options()),
  );

  protected readonly add = async (): Promise<void> => {
    const picked = this.picked();

    if (picked === undefined) {
      return;
    }

    await this.#store.patch({ field: CharacterPatchField.AddBoon, boon: ContentId.parse(picked) });
    this.picked.set(undefined);
  };

  protected readonly remove = (boon: ContentId) => async (): Promise<void> =>
    this.#store.patch({ field: CharacterPatchField.RemoveBoon, boon });
}
