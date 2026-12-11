import { findPropertyKind, FRONTIER_PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PropertyContext, PropertyDescriptor, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { Bulk, BulkWeight, Coin, Price } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import type { ItemFacts } from './item-facts';
import { ITEM_PROPERTIES, ItemPropertyId } from './item-properties';
import { RULES_PROPERTY_KINDS } from './rules-property-kinds';

const CONTEXT: PropertyContext = {
  compareText: (left, right) => left.localeCompare(right),
  formatNumber: String,
  formatList: (items) => items.join(', '),
  formatDate: (value) => value.toString(),
  translate: (key) => key,
};

const KINDS = new Map([...FRONTIER_PROPERTY_KINDS, ...RULES_PROPERTY_KINDS].map((kind) => [kind.id, kind]));
const OPTIONS: TableFromPropertiesOptions = { kinds: KINDS, context: CONTEXT };

function item(overrides: Partial<ItemFacts>): ItemFacts {
  return {
    id: 'item:rope',
    name: 'Rope',
    level: 0,
    traits: [],
    sources: [],
    price: undefined,
    bulk: undefined,
    ...overrides,
  };
}

function property(id: string): PropertyDescriptor<ItemFacts> {
  const found = ITEM_PROPERTIES.find((candidate) => candidate.id === id);

  if (found === undefined) {
    throw new Error(`No item property "${id}".`);
  }

  return found;
}

/** The sign of how a property's kind orders two items. */
function order(id: string, left: ItemFacts, right: ItemFacts): number {
  const { kind, value } = property(id);

  return Math.sign(findPropertyKind(KINDS, kind).compare(value(left), value(right), CONTEXT));
}

describe('the item properties', () => {
  it('build a column for each, headed by its label', () => {
    const ids = ITEM_PROPERTIES.map(({ id }) => id);
    const columns = tableFromProperties(ITEM_PROPERTIES, ids, OPTIONS).build();

    expect(columns.map((column) => column.header)).toStrictEqual(ITEM_PROPERTIES.map(({ label }) => label));
  });

  it('sort by worth in copper, an item with no price first', () => {
    const gold = item({ price: Price.parse({ coins: { [Coin.Gold]: 1 } }) });
    const silver = item({ price: Price.parse({ coins: { [Coin.Silver]: 9 } }) });

    expect(order(ItemPropertyId.Price, silver, gold)).toBe(-1);
    expect(order(ItemPropertyId.Price, item({ price: undefined }), silver)).toBe(-1);
    expect(order(ItemPropertyId.Price, gold, gold)).toBe(0);
  });

  it('sort by tenths of Bulk, so light sits below 1 and a kit with no Bulk comes first', () => {
    const light = item({ bulk: BulkWeight.Light });
    const negligible = item({ bulk: BulkWeight.Negligible });
    const none = item({ bulk: undefined });
    const one = item({ bulk: Bulk.parse(1) });
    const two = item({ bulk: Bulk.parse(2) });

    expect(order(ItemPropertyId.Bulk, light, one)).toBe(-1);
    expect(order(ItemPropertyId.Bulk, none, negligible)).toBe(-1);
    expect(order(ItemPropertyId.Bulk, two, one)).toBe(1);
  });
});
