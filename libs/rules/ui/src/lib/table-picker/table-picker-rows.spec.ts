import type { PropertyContext, PropertyDescriptor, PropertyKindMap } from '@pioneer/frontier/data';
import { describe, expect, it } from 'vitest';

import { RULES_PROPERTY_KINDS } from '../properties/rules-property-kinds';
import { shownTableRows } from './table-picker-rows';
import type { NamedRow, RowSorting } from './table-picker-rows';

interface Row extends NamedRow {
  readonly level: number | undefined;
}

const row = (id: string, name: string, level: number | undefined): Row => ({
  id,
  name,
  level,
  disabledReason: undefined,
});

const CONTEXT: PropertyContext = {
  compareText: (left, right) => left.localeCompare(right, 'en', { sensitivity: 'base' }),
  formatNumber: String,
  formatList: (items) => items.join(', '),
  formatDate: String,
  translate: (key) => key,
};

const KINDS: PropertyKindMap = new Map(RULES_PROPERTY_KINDS.map((kind) => [kind.id, kind]));

const LEVEL: PropertyDescriptor<Row> = {
  id: 'level',
  label: 'level',
  kind: 'rules-level',
  value: (entry) => entry.level,
};

const ORDER: RowSorting<Row> = { properties: [LEVEL], kinds: KINDS, context: CONTEXT };

const ROWS = [row('c', 'Cleric', 3), row('a', 'alchemist', undefined), row('b', 'Bard', 1), row('d', 'Druid', 3)];

const names = (rows: ReadonlyArray<Row>): Array<string> => rows.map(({ name }) => name);

describe(shownTableRows, () => {
  it('keeps the order given when no sort is asked for', () => {
    expect(names(shownTableRows(ROWS, { query: '', sort: undefined }, ORDER))).toStrictEqual([
      'Cleric',
      'alchemist',
      'Bard',
      'Druid',
    ]);
  });

  it('keeps the rows whose name holds the query, whatever its case', () => {
    expect(names(shownTableRows(ROWS, { query: '  AL ', sort: undefined }, ORDER))).toStrictEqual(['alchemist']);
  });

  it('sorts by the kind of the column, rows with no value first, ties by name', () => {
    const sorted = shownTableRows(ROWS, { query: '', sort: { column: 'level', descending: false } }, ORDER);
    expect(names(sorted)).toStrictEqual(['alchemist', 'Bard', 'Cleric', 'Druid']);
  });

  it('reverses for descending', () => {
    const sorted = shownTableRows(ROWS, { query: '', sort: { column: 'level', descending: true } }, ORDER);
    expect(names(sorted)).toStrictEqual(['Druid', 'Cleric', 'Bard', 'alchemist']);
  });

  it('sorts by name when the column is the name or names no property', () => {
    const sorted = shownTableRows(ROWS, { query: '', sort: { column: 'name', descending: false } }, ORDER);
    expect(names(sorted)).toStrictEqual(['alchemist', 'Bard', 'Cleric', 'Druid']);
  });
});
