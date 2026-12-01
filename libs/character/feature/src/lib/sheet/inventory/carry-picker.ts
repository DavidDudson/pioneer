import { computed, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { HANDS_MAX, ONE_HAND } from '@pioneer/character/domain';
import type { ItemEntry } from '@pioneer/character/domain';
import { injectTranslate } from '@pioneer/frontier';
import { PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor, TableColumn, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { BulkWeight, ContentKind } from '@pioneer/rules/sdk';
import type { Bulk } from '@pioneer/rules/sdk';
import { injectTableOptions, PickerRows, propertyColumns, propertyOrder, RulesPropertyKindId } from '@pioneer/rules/ui';
import type { Chip, RowOrder } from '@pioneer/rules/ui';

import { CARRY_LABELS, CarryChoice, carryChoices } from './carry-options';

/** One way to carry an item: its name, the hands it takes, what it does and the Bulk it adds. */
export interface CarryRow {
  readonly value: CarryChoice;
  readonly label: string;
  /** The hands it takes: none, one or both. */
  readonly hands: number;
  /** What carrying it this way does, already translated. */
  readonly effect: string;
  /** The Bulk it adds while carried this way. */
  readonly bulk: Bulk;
}

const HANDS_TAKEN: Readonly<Record<CarryChoice, number>> = {
  [CarryChoice.Worn]: 0,
  [CarryChoice.OneHand]: ONE_HAND,
  [CarryChoice.TwoHands]: HANDS_MAX,
  [CarryChoice.Stowed]: 0,
  [CarryChoice.Dropped]: 0,
};

const EFFECT_KEYS: Readonly<Record<CarryChoice, string>> = {
  [CarryChoice.Worn]: 'character.sheet.inventory.carryEffect.worn',
  [CarryChoice.OneHand]: 'character.sheet.inventory.carryEffect.oneHand',
  [CarryChoice.TwoHands]: 'character.sheet.inventory.carryEffect.twoHands',
  [CarryChoice.Stowed]: 'character.sheet.inventory.carryEffect.stowed',
  [CarryChoice.Dropped]: 'character.sheet.inventory.carryEffect.dropped',
};

/** The Bulk `entry` adds carried as `choice`: nothing dropped, a container's lighter worn weight worn, else its own. */
export function bulkCarried(entry: ItemEntry | undefined, choice: CarryChoice): Bulk {
  if (entry === undefined || choice === CarryChoice.Dropped) {
    return BulkWeight.Negligible;
  }

  const held = entry.kind === ContentKind.Equipment ? entry.data.container?.heldBulk : undefined;

  return choice === CarryChoice.Worn ? entry.data.bulk : (held ?? entry.data.bulk);
}

/** The ways `entry` can be carried as rows, each translated by `say`. */
export function carryRows(entry: ItemEntry | undefined, say: (key: string) => string): ReadonlyArray<CarryRow> {
  return carryChoices(entry).map((choice) => ({
    value: choice,
    label: say(CARRY_LABELS[choice]),
    hands: HANDS_TAKEN[choice],
    effect: say(EFFECT_KEYS[choice]),
    bulk: bulkCarried(entry, choice),
  }));
}

/** The properties of a carry row: the way, the hands it takes as a meter, what it does, and the Bulk it adds. */
const CARRY_PROPERTIES: ReadonlyArray<PropertyDescriptor<CarryRow>> = [
  {
    id: 'name',
    label: 'character.sheet.inventory.carryColumns.name',
    kind: PropertyKindId.Text,
    value: (row) => row.label,
    width: 'md',
  },
  {
    id: 'hands',
    label: 'character.sheet.inventory.carryColumns.hands',
    kind: RulesPropertyKindId.Count,
    value: (row) => ({
      used: row.hands,
      max: HANDS_MAX,
      label: 'character.sheet.inventory.carryColumns.handsUsed',
    }),
    width: 'sm',
  },
  {
    id: 'effect',
    label: 'character.sheet.inventory.carryColumns.effect',
    kind: RulesPropertyKindId.Chips,
    value: (row): ReadonlyArray<Chip> => [{ label: row.effect }],
    sortable: false,
    width: 'lg',
  },
  {
    id: 'bulk',
    label: 'character.sheet.inventory.carryColumns.bulk',
    kind: RulesPropertyKindId.Bulk,
    value: (row) => row.bulk,
    width: 'sm',
  },
];

/** How the carry rows are searched and sorted. */
export function carryOrder(options: TableFromPropertiesOptions): RowOrder<CarryRow> {
  return propertyOrder(CARRY_PROPERTIES, (row) => `${row.label} ${row.effect}`, options);
}

/** The columns of a carry picker. */
function carryColumns(options: TableFromPropertiesOptions): ReadonlyArray<TableColumn<CarryRow>> {
  return propertyColumns(CARRY_PROPERTIES, options);
}

const carryValue = (row: CarryRow): string => row.value;
const carryLabel = (row: CarryRow): string => row.label;

/** A carry picker's rows, columns and the functions it reads them with. */
export interface CarryPicker {
  readonly rows: PickerRows<CarryRow>;
  readonly columns: Signal<ReadonlyArray<TableColumn<CarryRow>>>;
  readonly value: (row: CarryRow) => string;
  readonly label: (row: CarryRow) => string;
}

/**
 * The carry picker for the item of `entry`. Re-read when the messages load or the language changes, as the place
 * picker is. Call in an injection context.
 */
export function injectCarryPicker(entry: Signal<ItemEntry | undefined>): CarryPicker {
  const i18n = inject(TranslocoService);
  const messages = injectTranslate();

  const all = computed((): ReadonlyArray<CarryRow> => {
    messages();

    return carryRows(entry(), (key) => i18n.translate(key));
  });

  const options = injectTableOptions();
  const columns = computed(() => carryColumns(options));

  return { rows: new PickerRows(all, carryOrder(options)), columns, value: carryValue, label: carryLabel };
}
