import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { form, FormField, validateStandardSchema } from '@angular/forms/signals';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { hasShiftingRune, InventoryItemId, PlayCommandField, shiftsFor } from '@pioneer/character/domain';
import type { InventoryItem, RunedContent } from '@pioneer/character/domain';
import { AsyncButton, AsyncForm, Field, FieldError, Label, Stack, Text } from '@pioneer/frontier';
import { Picker } from '@pioneer/frontier/data';
import { ContentId } from '@pioneer/rules/sdk';
import { injectTableOptions, PickerRows } from '@pioneer/rules/ui';
import * as z from 'zod';

import { CharacterStore } from '../../../data/character-store';
import { PlayStore } from '../../../data/play-store';
import { describeSaveError } from '../../sheet-field';
import { weaponColumns, weaponLabel, weaponOrder, weaponValue } from './shift-picker';
import type { WeaponRow } from './shift-picker';

/** What the shift form submits: the weapon whose shape the item takes. */
const ShiftForm = z.object({ weapon: ContentId });

interface ShiftModel {
  readonly weapon: string;
}

const EMPTY_SHIFT: ShiftModel = { weapon: '' };

/**
 * One item with a shifting rune: the weapon it has the shape of, a picker for another melee weapon that takes the
 * same number of hands, and a button to return it to its own shape. Shown only while the item has the rune.
 */
@Component({
  selector: 'pio-item-shift',
  imports: [AsyncButton, AsyncForm, Field, FieldError, FormField, Label, Picker, Stack, Text, TranslocoPipe],
  templateUrl: './item-shift.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemShift {
  /** The inventory item's id, as the line carries it. */
  public readonly id = input.required({ transform: (id: string): InventoryItemId => InventoryItemId.parse(id) });
  /** The name the line shows, for the labels. */
  public readonly name = input.required<string>();
  /** The items and runes the loaded packs offer. */
  public readonly content = input.required<RunedContent>();

  readonly #store = inject(CharacterStore);
  readonly #play = inject(PlayStore);
  readonly #i18n = inject(TranslocoService);
  readonly #tableOptions = injectTableOptions();

  readonly #item: Signal<InventoryItem | undefined> = computed(() =>
    this.#store.selected()?.document.inventory.items.find((each) => each.id === this.id()),
  );

  /** Whether the item has a shifting rune, which is all that offers a shape. */
  protected readonly shifts = computed(() => {
    const item = this.#item();

    return item !== undefined && hasShiftingRune(item, this.content().items.get(item.item), this.content().runes);
  });

  /** The name of the weapon the item has the shape of; none while it has its own. */
  protected readonly taken: Signal<string | undefined> = computed(() => {
    const taken = this.#play.play.data()?.play.shapes[this.id()];

    return taken === undefined ? undefined : this.content().items.get(taken)?.name;
  });

  /** The weapons the item can take the shape of, by name. */
  protected readonly weapons = new PickerRows<WeaponRow>(
    computed((): ReadonlyArray<WeaponRow> => {
      const item = this.#item();

      return item === undefined
        ? []
        : shiftsFor(item, this.content()).map(({ id, name }): WeaponRow => ({ value: id, label: name }));
    }),
    weaponOrder(this.#tableOptions),
  );
  protected readonly weaponColumns = weaponColumns(this.#tableOptions);
  protected readonly weaponValue = weaponValue;
  protected readonly weaponLabel = weaponLabel;

  protected readonly model = signal<ShiftModel>(EMPTY_SHIFT);
  protected readonly form = form(this.model, (path) => {
    validateStandardSchema(path, ShiftForm);
  });

  protected readonly shift = async (value: ShiftModel): Promise<void> => {
    const { weapon } = ShiftForm.parse(value);
    await this.#play.send({ field: PlayCommandField.ShiftWeapon, item: this.id(), shape: weapon });
    this.model.set(EMPTY_SHIFT);
  };

  protected readonly reset = async (): Promise<void> =>
    this.#play.send({ field: PlayCommandField.ShiftWeapon, item: this.id() });

  protected readonly describeError = (error: Error): string => {
    const { key, params } = describeSaveError(error);

    return this.#i18n.translate(key, params);
  };
}
