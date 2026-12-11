import { describe, expect, it } from 'vitest';

import { shownRulesRows } from './rules-picker-table';
import type { RulesPickerRow } from './rules-picker-table';

const COLLATOR = new Intl.Collator('en');

const FORMAT = {
  compare: (left: string, right: string): number => COLLATOR.compare(left, right),
  compareNames: (left: string, right: string): number => COLLATOR.compare(left, right),
};

const rows: ReadonlyArray<RulesPickerRow<string>> = [
  { value: 'b', label: 'Bravo', group: 'Core' },
  { value: 'a', label: 'Alpha', group: 'Extra' },
  { value: 'c', label: 'Charlie', group: 'Core' },
];

const values = (shown: ReadonlyArray<RulesPickerRow<string>>): ReadonlyArray<string> => shown.map((row) => row.value);

describe(shownRulesRows, () => {
  it('keeps the given order when no sort is asked for', () => {
    expect(values(shownRulesRows(rows, { query: '', sort: undefined, format: FORMAT }))).toStrictEqual(['b', 'a', 'c']);
  });

  it('matches the name or the group, ignoring case and surrounding space', () => {
    expect(values(shownRulesRows(rows, { query: ' ALPHA ', sort: undefined, format: FORMAT }))).toStrictEqual(['a']);
    expect(values(shownRulesRows(rows, { query: 'core', sort: undefined, format: FORMAT }))).toStrictEqual(['b', 'c']);
  });

  it('is empty when nothing matches', () => {
    expect(shownRulesRows(rows, { query: 'zulu', sort: undefined, format: FORMAT })).toStrictEqual([]);
  });

  it('orders by name, or by group with the name settling ties', () => {
    expect(
      values(shownRulesRows(rows, { query: '', sort: { column: 'name', descending: false }, format: FORMAT })),
    ).toStrictEqual(['a', 'b', 'c']);
    expect(
      values(shownRulesRows(rows, { query: '', sort: { column: 'group', descending: false }, format: FORMAT })),
    ).toStrictEqual(['b', 'c', 'a']);
    expect(
      values(shownRulesRows(rows, { query: '', sort: { column: 'group', descending: true }, format: FORMAT })),
    ).toStrictEqual(['a', 'c', 'b']);
  });
});
