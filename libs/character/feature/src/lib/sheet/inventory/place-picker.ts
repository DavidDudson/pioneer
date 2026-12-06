import { computed, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { ContainerEffect, containerLoad, InventoryItemId } from '@pioneer/character/domain';
import type { Inventory, ItemContent } from '@pioneer/character/domain';
import { injectTranslate, LocaleFormat } from '@pioneer/frontier';
import { PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor, TableColumn, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { injectTableOptions, PickerRows, propertyColumns, propertyOrder, RulesPropertyKindId } from '@pioneer/rules/ui';
import type { MessageLine, OrderedLines, RowOrder } from '@pioneer/rules/ui';

import { CharacterStore } from '../../data/character-store';
import { containerOptions, LOOSE } from './sheet-inventory';

/** Tenths in a Bulk: what `containerLoad` counts in. */
const TENTHS = 10;

/** One place an item can go: its name, what it holds against what it can, and how many lines are in it. */
export interface PlaceRow {
  readonly value: string;
  readonly label: string;
  /** The Bulk inside, in tenths; undefined for the loose place, which is no container. */
  readonly held: number | undefined;
  /** The whole Bulk it can hold; undefined when unlimited. */
  readonly capacity: number | undefined;
  /** What the container does to the Bulk it holds, which the Bulk column gives as the reason; undefined for the loose place. */
  readonly effect: ContainerEffect | undefined;
  /** The lines inside it. */
  readonly lines: number;
}

/** The message that says why a container's Bulk is what it is, by what it does to the Bulk it holds. */
const EFFECT_REASONS: Readonly<Record<ContainerEffect, string>> = {
  [ContainerEffect.AddsAll]: 'character.sheet.inventory.placeEffect.addsAll',
  [ContainerEffect.Ignores]: 'character.sheet.inventory.placeEffect.ignores',
  [ContainerEffect.AddsNone]: 'character.sheet.inventory.placeEffect.addsNone',
};

/** The message of how many items a place holds. */
const ITEMS_MESSAGE = 'character.sheet.inventory.placeItems';

/** The lines that say what a place holds against its limit, and why when its effect changes the figure. */
function bulkLines(row: PlaceRow, format: (value: number) => string): ReadonlyArray<MessageLine> {
  if (row.held === undefined) {
    return [];
  }

  const held = format(row.held / TENTHS);
  const reason = row.effect === undefined ? [] : [{ key: EFFECT_REASONS[row.effect] }];

  return [
    row.capacity === undefined
      ? { key: 'character.sheet.inventory.placeBulkUnlimited', params: { held } }
      : { key: 'character.sheet.inventory.placeBulk', params: { held, capacity: format(row.capacity) } },
    ...reason,
  ];
}

/**
 * The properties of a place: the name, what it holds against its limit, sorted by how much it holds, and how many
 * items, sorted by that number. `format` writes a number in the viewer's locale.
 */
function placeProperties(format: (value: number) => string): ReadonlyArray<PropertyDescriptor<PlaceRow>> {
  return [
    {
      id: 'name',
      label: 'character.sheet.inventory.placeColumns.name',
      kind: PropertyKindId.Text,
      value: (row) => row.label,
      width: 'md',
    },
    {
      id: 'bulk',
      label: 'character.sheet.inventory.placeColumns.bulk',
      kind: RulesPropertyKindId.OrderedLines,
      value: (row): OrderedLines => ({ order: row.held ?? -1, lines: bulkLines(row, format) }),
      width: 'md',
    },
    {
      id: 'items',
      label: 'character.sheet.inventory.placeColumns.items',
      kind: RulesPropertyKindId.OrderedLines,
      value: (row): OrderedLines => ({
        order: row.lines,
        lines: [{ key: ITEMS_MESSAGE, params: { count: row.lines } }],
      }),
      width: 'sm',
    },
  ];
}

/** How the places are searched and sorted. */
export function placeOrder(options: TableFromPropertiesOptions): RowOrder<PlaceRow> {
  return propertyOrder(placeProperties(String), (row) => row.label, options);
}

/** The columns of a place picker, with its numbers written by `format`. */
function placeColumns(
  options: TableFromPropertiesOptions,
  format: (value: number) => string,
): ReadonlyArray<TableColumn<PlaceRow>> {
  return propertyColumns(placeProperties(format), options);
}

const placeValue = (row: PlaceRow): string => row.value;
const placeLabel = (row: PlaceRow): string => row.label;

/** Which item is being placed, and what the loose place is called. */
export interface PlaceScope {
  readonly moving: InventoryItemId | undefined;
  readonly loose: string;
}

/** The loose place, then each container `moving` isn't in, with what it holds. */
export function placeRows(inventory: Inventory, content: ItemContent, where: PlaceScope): ReadonlyArray<PlaceRow> {
  const { moving, loose } = where;
  const looseLines = inventory.items.filter((each) => each.container === undefined).length;

  const containers = containerOptions(inventory, content, moving).map((option): PlaceRow => {
    const load = containerLoad(inventory, content, InventoryItemId.parse(option.value));

    return {
      value: option.value,
      label: option.label,
      held: load?.held,
      capacity: load?.capacity,
      effect: load?.effect,
      lines: load?.lines ?? 0,
    };
  });

  return [
    { value: LOOSE, label: loose, held: undefined, capacity: undefined, effect: undefined, lines: looseLines },
    ...containers,
  ];
}

/** A place picker's rows, columns and the functions it reads them with. */
export interface PlacePicker {
  readonly rows: PickerRows<PlaceRow>;
  readonly columns: Signal<ReadonlyArray<TableColumn<PlaceRow>>>;
  readonly value: (row: PlaceRow) => string;
  readonly label: (row: PlaceRow) => string;
}

/**
 * The place picker for an item `moving` (or a new one when undefined): the places as rows, the columns, and the
 * search and sort the picker reports. Re-read when the messages load or the language changes. Call in an injection
 * context.
 */
export function injectPlacePicker(
  content: Signal<ItemContent>,
  moving: Signal<InventoryItemId | undefined>,
): PlacePicker {
  const i18n = inject(TranslocoService);
  const store = inject(CharacterStore);
  const format = inject(LocaleFormat);
  const messages = injectTranslate();

  const all = computed((): ReadonlyArray<PlaceRow> => {
    messages();
    const inventory = store.selected()?.document.inventory;
    const loose = i18n.translate('character.sheet.inventory.loose');

    return inventory === undefined
      ? [{ value: LOOSE, label: loose, held: undefined, capacity: undefined, effect: undefined, lines: 0 }]
      : placeRows(inventory, content(), { moving: moving(), loose });
  });

  const options = injectTableOptions();

  const columns = computed(() => {
    messages();

    return placeColumns(options, (value) => format.number(value));
  });

  return { rows: new PickerRows(all, placeOrder(options)), columns, value: placeValue, label: placeLabel };
}
