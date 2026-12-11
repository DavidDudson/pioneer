import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { Signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CharacterPatchField, InventoryItemId } from '@pioneer/character/domain';
import type { Character, CustomItem } from '@pioneer/character/domain';
import { InlineEditor, InlineField, TextInput } from '@pioneer/frontier';

import { CharacterStore } from '../../../data/character-store';
import { sheetField } from '../../sheet-field';
import { BulkDraft, bulkOfDraft, draftOfBulk } from './custom-item-bulk';

/** What one of a custom item weighs, as an inline edit: L, a whole number, or 0 for none. */
@Component({
  selector: 'pio-custom-item-bulk',
  imports: [InlineEditor, InlineField, TextInput, TranslocoPipe],
  templateUrl: './custom-item-bulk.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomItemBulk {
  /** The custom item's id. */
  public readonly id = input.required({ transform: (id: string): InventoryItemId => InventoryItemId.parse(id) });
  /** The name the line shows, for the label. */
  public readonly name = input.required<string>();

  readonly #store = inject(CharacterStore);
  readonly #item: Signal<CustomItem | undefined> = computed(() =>
    this.#store.selected()?.document.inventory.customItems.find((each) => each.id === this.id()),
  );
  readonly #holder: Signal<Character | undefined> = computed(() =>
    this.#item() === undefined ? undefined : this.#store.selected(),
  );

  protected readonly bulk = sheetField<string>(this.#holder, {
    read: () => draftOfBulk(this.#item()?.bulk),
    empty: '0',
    schema: BulkDraft,
    save: async (value) =>
      this.#store.patch({ field: CharacterPatchField.SetCustomItemBulk, id: this.id(), bulk: bulkOfDraft(value) }),
  });
}
