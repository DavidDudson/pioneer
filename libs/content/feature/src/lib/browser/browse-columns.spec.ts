import { FRONTIER_PROPERTY_KINDS } from '@pioneer/frontier/data';
import type { PropertyContext, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { RULES_PROPERTY_KINDS } from '@pioneer/rules/ui';
import { describe, expect, it } from 'vitest';

import { featBrowseColumns, itemBrowseColumns } from './browse-columns';

const CONTEXT: PropertyContext = {
  compareText: (left, right) => left.localeCompare(right),
  formatNumber: String,
  formatList: (items) => items.join(', '),
  formatDate: (value) => value.toString(),
  translate: (key) => key,
};

const OPTIONS: TableFromPropertiesOptions = {
  kinds: new Map([...FRONTIER_PROPERTY_KINDS, ...RULES_PROPERTY_KINDS].map((kind) => [kind.id, kind])),
  context: CONTEXT,
};

describe(featBrowseColumns, () => {
  const columns = featBrowseColumns(true, OPTIONS);

  it('lists the name and kind, then the feat properties, then the source and legacy columns', () => {
    expect(columns.map((column) => column.id)).toStrictEqual([
      'name',
      'kind',
      'level',
      'category',
      'actions',
      'traits',
      'prerequisites',
      'source',
      'legacy',
    ]);
  });

  it('keeps the codes a shared link already names', () => {
    const codes = Object.fromEntries(columns.map((column) => [column.id, column.meta?.code]));

    expect(codes).toMatchObject({ name: 'name', kind: 'kind', level: 'lvl', traits: 'trt', source: 'src' });
    expect(codes).toMatchObject({ category: 'cat', actions: 'act', prerequisites: 'pre' });
  });

  it('lets every column but the name be hidden', () => {
    const hideable = columns.map((column) => [column.id, column.meta?.hideable]);

    expect(hideable).toStrictEqual([
      ['name', false],
      ['kind', true],
      ['level', true],
      ['category', true],
      ['actions', true],
      ['traits', true],
      ['prerequisites', true],
      ['source', true],
      ['legacy', true],
    ]);
  });

  it('hides the kind at first', () => {
    expect(columns.find((column) => column.id === 'kind')?.meta?.defaultHidden).toBe(true);
  });
});

describe(itemBrowseColumns, () => {
  const columns = itemBrowseColumns(false, OPTIONS);

  it('lists the name and kind, then the item properties, then the source and legacy columns', () => {
    expect(columns.map((column) => column.id)).toStrictEqual([
      'name',
      'kind',
      'level',
      'price',
      'bulk',
      'traits',
      'source',
      'legacy',
    ]);
  });

  it('gives price and Bulk the codes a shared link names, and lets them be hidden', () => {
    const price = columns.find((column) => column.id === 'price');
    const bulk = columns.find((column) => column.id === 'bulk');

    expect([price?.meta?.code, price?.meta?.hideable]).toStrictEqual(['price', true]);
    expect([bulk?.meta?.code, bulk?.meta?.hideable]).toStrictEqual(['bulk', true]);
  });

  it('shows the kind when the list holds more than one', () => {
    expect(columns.find((column) => column.id === 'kind')?.meta?.defaultHidden).toBe(false);
  });

  it('hides the kind when the list holds one kind', () => {
    const single = itemBrowseColumns(true, OPTIONS);

    expect(single.find((column) => column.id === 'kind')?.meta?.defaultHidden).toBe(true);
  });
});
