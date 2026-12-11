import { describe, expect, it } from 'vitest';

import { RARE, RARITY } from './filter-bar-testing';
import { FilterKind, FilterOperator, isComplete, operatorsFor, valueText, withOperator } from './filter-bar.types';
import type { FilterCondition, FilterField } from './filter-bar.types';

function echo(key: string): string {
  return key;
}

describe('filter bar types', () => {
  it('offers each kind its operators, the default first', () => {
    expect(operatorsFor(FilterKind.Set)).toStrictEqual(['is', 'isNot', 'isAnyOf']);
    expect(operatorsFor(FilterKind.Flag)).toStrictEqual(['is', 'isNot']);
    expect(operatorsFor(FilterKind.Range)).toStrictEqual(['is', 'between']);
    expect(operatorsFor(FilterKind.Text)).toStrictEqual(['is', 'isNot']);
    expect(operatorsFor(FilterKind.Date)).toStrictEqual(['is', 'between']);
  });

  it('offers a reference the set operators and is empty', () => {
    expect(operatorsFor(FilterKind.EntityRef)).toStrictEqual(['is', 'isNot', 'isAnyOf', 'isEmpty']);
  });

  it('calls a filter complete once it has what its operator needs', () => {
    expect(isComplete({ field: 'a', operator: FilterOperator.Is, values: [] })).toBe(false);
    expect(isComplete({ field: 'a', operator: FilterOperator.Is, values: ['x'] })).toBe(true);
    expect(isComplete({ field: 'a', operator: FilterOperator.IsAnyOf, values: [] })).toBe(false);
    expect(isComplete({ field: 'a', operator: FilterOperator.Between, values: ['', ''] })).toBe(false);
    expect(isComplete({ field: 'a', operator: FilterOperator.Between, values: ['', '4'] })).toBe(true);
  });

  it('calls is empty complete with no values', () => {
    expect(isComplete({ field: 'a', operator: FilterOperator.IsEmpty, values: [] })).toBe(true);
  });

  it('reads a date span like a range', () => {
    const released: FilterField = { id: 'released', label: 'Released', kind: FilterKind.Date };

    const condition: FilterCondition = {
      field: 'released',
      operator: FilterOperator.Between,
      values: ['2026-01-02', ''],
    };

    expect(valueText(released, condition, { translate: echo, formatList: (items) => items.join(', ') })).toBe(
      'frontier.filterBar.range.from',
    );
  });

  it('reads option labels, falling back to the value', () => {
    const condition: FilterCondition = { field: 'rarity', operator: FilterOperator.IsAnyOf, values: ['common', 'x'] };

    expect(valueText(RARITY, condition, { translate: echo, formatList: (items) => items.join(', ') })).toBe(
      'Common, x',
    );
  });

  it('keeps values that still fit a new operator and clears bounds', () => {
    const many: FilterCondition = { field: 'rarity', operator: FilterOperator.IsAnyOf, values: ['rare', 'common'] };
    const bounds: FilterCondition = { field: 'level', operator: FilterOperator.Between, values: ['3', '5'] };

    expect(withOperator(many, FilterOperator.Is).values).toStrictEqual(['rare']);
    expect(withOperator(many, FilterOperator.IsAnyOf)).toStrictEqual(many);
    expect(withOperator(bounds, FilterOperator.Is).values).toStrictEqual([]);
    expect(withOperator(RARE, FilterOperator.Between).values).toStrictEqual([]);
  });

  it('clears the values to or from is empty', () => {
    const empty: FilterCondition = { field: 'rarity', operator: FilterOperator.IsEmpty, values: [] };
    const many: FilterCondition = { field: 'rarity', operator: FilterOperator.IsAnyOf, values: ['rare', 'common'] };

    expect(withOperator(many, FilterOperator.IsEmpty).values).toStrictEqual([]);
    expect(withOperator(empty, FilterOperator.Is).values).toStrictEqual([]);
  });
});
