import type { SelectOption } from '@pioneer/frontier';
import { FRONTIER_PROPERTY_KINDS } from '@pioneer/frontier/data';
import type { TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { describe, expect, it } from 'vitest';

import { optionColumns, optionLabel, optionOrder, optionValue } from './option-rows';
import { shownRows } from './picker-rows';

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

const options: ReadonlyArray<SelectOption<string>> = [
  { value: 'staff', label: 'Staff of Fire' },
  { value: 'wand', label: 'Wand of Frost' },
  { value: 'rod', label: 'Rod of Wonder' },
];

const labels = (shown: ReadonlyArray<SelectOption<string>>): ReadonlyArray<string> =>
  shown.map((row) => optionLabel(row));

describe(optionOrder, () => {
  it('searches the labels, whatever the case', () => {
    const shown = shownRows(options, { query: ' OF f', sort: undefined }, optionOrder(OPTIONS));
    expect(labels(shown)).toStrictEqual(['Staff of Fire', 'Wand of Frost']);
  });

  it('sorts by the name column, either way', () => {
    const down = { column: 'name', descending: true };
    const shown = shownRows(options, { query: '', sort: down }, optionOrder(OPTIONS));
    expect(labels(shown)).toStrictEqual(['Wand of Frost', 'Staff of Fire', 'Rod of Wonder']);
  });
});

describe(optionColumns, () => {
  it('is one name column under the header', () => {
    expect(optionColumns('Name', OPTIONS).map((column) => column.id)).toStrictEqual(['name']);
  });
});

describe(optionValue, () => {
  it('reads the value of an option', () => {
    expect(optionValue({ value: 'rod', label: 'Rod of Wonder' })).toBe('rod');
  });
});
