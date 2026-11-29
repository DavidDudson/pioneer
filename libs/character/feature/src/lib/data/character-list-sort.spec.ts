import { CharacterSort } from '@pioneer/character/domain';
import { SortDirection } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { DEFAULT_ORDER, orderOfSorting } from './character-list-sort';

describe(orderOfSorting, () => {
  it('orders by the property the header pressed, the way round it asked', () => {
    expect(orderOfSorting([{ column: 'level', descending: true }])).toStrictEqual({
      sort: CharacterSort.Level,
      direction: SortDirection.Desc,
    });
  });

  it('skips a column the server cannot order by', () => {
    expect(
      orderOfSorting([
        { column: 'ancestry', descending: false },
        { column: 'name', descending: false },
      ]),
    ).toStrictEqual({ sort: CharacterSort.Name, direction: SortDirection.Asc });
  });

  it('returns to the default order with none asked for', () => {
    expect(orderOfSorting([])).toStrictEqual(DEFAULT_ORDER);
    expect(orderOfSorting([{ column: 'class', descending: true }])).toStrictEqual(DEFAULT_ORDER);
  });
});
