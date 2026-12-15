import { FilterOperator } from '@pioneer/frontier';
import { ContentSort } from '@pioneer/rules/rule-elements';
import { SortDirection } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { sortsOnServer, wireFilters, wireSort } from './browse-wire';

describe('the wire filters', () => {
  it('names the field as the property, keeping the operator and the values', () => {
    expect(wireFilters([{ field: 'traits', operator: FilterOperator.IsNot, values: ['evil'] }])).toStrictEqual([
      { property: 'traits', operator: FilterOperator.IsNot, values: ['evil'] },
    ]);
  });
});

describe('the wire sort', () => {
  it('orders by the first sorted column the database can sort by', () => {
    expect(
      wireSort([
        { column: 'price', descending: false },
        { column: 'level', descending: true },
      ]),
    ).toStrictEqual({ sort: ContentSort.Level, direction: SortDirection.Desc });
  });

  it('leaves the order to the server when no sorted column is one it can sort by', () => {
    expect(wireSort([{ column: 'price', descending: true }])).toStrictEqual({
      sort: undefined,
      direction: SortDirection.Asc,
    });
    expect(sortsOnServer('price')).toBe(false);
  });
});
