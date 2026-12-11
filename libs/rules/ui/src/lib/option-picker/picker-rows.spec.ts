import { FRONTIER_PROPERTY_KINDS, PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { describe, expect, it } from 'vitest';

import { propertyOrder, shownRows } from './picker-rows';

interface Row {
  readonly name: string;
  readonly size: number;
}

const rows: ReadonlyArray<Row> = [
  { name: 'Backpack', size: 4 },
  { name: 'Satchel', size: 10 },
  { name: 'Belt pouch', size: 4 },
];

const OPTIONS: TableFromPropertiesOptions = {
  kinds: new Map(FRONTIER_PROPERTY_KINDS.map((kind) => [kind.id, kind])),
  context: {
    compareText: (left, right) => left.localeCompare(right),
    formatNumber: String,
    formatList: (items) => items.join(', '),
    formatDate: String,
    translate: (key) => key,
  },
};

const PROPERTIES: ReadonlyArray<PropertyDescriptor<Row>> = [
  { id: 'name', label: 'Name', kind: PropertyKindId.Text, value: (row) => row.name },
  { id: 'size', label: 'Size', kind: PropertyKindId.Number, value: (row) => row.size },
];

const order = propertyOrder(PROPERTIES, (row) => row.name, OPTIONS);

const names = (shown: ReadonlyArray<Row>): ReadonlyArray<string> => shown.map((row) => row.name);

describe(shownRows, () => {
  it('keeps the given order when no sort is asked for', () => {
    expect(names(shownRows(rows, { query: '', sort: undefined }, order))).toStrictEqual([
      'Backpack',
      'Satchel',
      'Belt pouch',
    ]);
  });

  it('matches the text, ignoring case and surrounding space, and can match nothing', () => {
    expect(names(shownRows(rows, { query: ' POUCH ', sort: undefined }, order))).toStrictEqual(['Belt pouch']);
    expect(shownRows(rows, { query: 'chest', sort: undefined }, order)).toStrictEqual([]);
  });

  it('orders by the kind of the column, with the text settling ties', () => {
    expect(names(shownRows(rows, { query: '', sort: { column: 'size', descending: false } }, order))).toStrictEqual([
      'Backpack',
      'Belt pouch',
      'Satchel',
    ]);
    expect(names(shownRows(rows, { query: '', sort: { column: 'size', descending: true } }, order))).toStrictEqual([
      'Satchel',
      'Belt pouch',
      'Backpack',
    ]);
  });

  it('orders by the text when the column names no property', () => {
    expect(names(shownRows(rows, { query: '', sort: { column: 'nope', descending: false } }, order))).toStrictEqual([
      'Backpack',
      'Belt pouch',
      'Satchel',
    ]);
  });
});
