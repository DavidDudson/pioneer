import type { PropertyDescriptor } from '@pioneer/frontier/data';
import type { ValueOf } from '@pioneer/shared/kernel';

import { PickerCellMessage } from '../picker-cells/picker-cell-messages';
import { LEVEL_PROPERTY, NAME_PROPERTY, SOURCE_PROPERTY, TRAITS_PROPERTY } from './common-properties';
import type { ItemFacts } from './item-facts';
import { RulesPropertyKindId } from './rules-property-kinds';

/** The ids of an item's properties, which a table is asked to show by. */
export const ItemPropertyId = {
  Name: NAME_PROPERTY.id,
  Level: LEVEL_PROPERTY.id,
  Price: 'price',
  Bulk: 'bulk',
  Traits: TRAITS_PROPERTY.id,
  Source: SOURCE_PROPERTY.id,
} as const;

export type ItemPropertyId = ValueOf<typeof ItemPropertyId>;

const PRICE_PROPERTY: PropertyDescriptor<ItemFacts, unknown, ItemPropertyId> = {
  id: ItemPropertyId.Price,
  label: PickerCellMessage.PriceColumn,
  kind: RulesPropertyKindId.Price,
  value: (item) => item.price,
  width: 'sm',
};

const BULK_PROPERTY: PropertyDescriptor<ItemFacts, unknown, ItemPropertyId> = {
  id: ItemPropertyId.Bulk,
  label: PickerCellMessage.BulkColumn,
  kind: RulesPropertyKindId.Bulk,
  value: (item) => item.bulk,
  width: 'sm',
};

/**
 * What an item has, in the order a table lists it: the common properties and the price and Bulk an item adds. A
 * table picks the ids it shows, so a new property is one entry here.
 */
export const ITEM_PROPERTIES: ReadonlyArray<PropertyDescriptor<ItemFacts, unknown, ItemPropertyId>> = [
  NAME_PROPERTY,
  LEVEL_PROPERTY,
  PRICE_PROPERTY,
  BULK_PROPERTY,
  TRAITS_PROPERTY,
  SOURCE_PROPERTY,
];
