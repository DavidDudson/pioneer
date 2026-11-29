import { convertToParamMap } from '@angular/router';
import { CharacterListState, CharacterSort, FIRST_PAGE, PageNumber } from '@pioneer/character/domain';
import { SortDirection } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import {
  isFiltered,
  listStateFromParams,
  pageCount,
  paramsFromListState,
  sortingFromListState,
  withTableSorting,
} from './character-list-filters';

const SECOND_PAGE = PageNumber.parse(2);

/** The address's parameters for `state`, as text, without the keys it leaves out. */
function addressOf(state: CharacterListState): Record<string, string> {
  const written = Object.entries(paramsFromListState(state));
  const present = written.filter((entry) => entry[1] !== undefined);

  return Object.fromEntries(present.map((entry) => [entry[0], String(entry[1])]));
}

describe('the list state in the address', () => {
  it('is the first page, unfiltered, with no parameters', () => {
    const state = listStateFromParams(convertToParamMap({}));
    expect(state.page).toBe(FIRST_PAGE);
    expect(isFiltered(state)).toBe(false);
    expect(addressOf(state)).toStrictEqual({});
  });

  it('round-trips a page and every filter', () => {
    const params = { page: '2', minLevel: '3', maxLevel: '9', name: 'kyra' };
    const state = listStateFromParams(convertToParamMap(params));
    expect(state).toMatchObject({ page: SECOND_PAGE, minLevel: 3, maxLevel: 9, name: 'kyra' });
    expect(isFiltered(state)).toBe(true);
    expect(addressOf(state)).toStrictEqual(params);
  });

  it('leaves out a value that does not read, keeping the rest', () => {
    const state = listStateFromParams(convertToParamMap({ page: '0', minLevel: '40', classId: 'fighter', name: 'ka' }));
    expect(state).toMatchObject({ page: FIRST_PAGE, name: 'ka' });
    expect(state.minLevel).toBeUndefined();
    expect(state.classId).toBeUndefined();
  });

  it('writes a page only past the first', () => {
    expect(addressOf(CharacterListState.parse({ page: 1 }))).toStrictEqual({});
    expect(addressOf(CharacterListState.parse({ page: 2 }))).toStrictEqual({ page: '2' });
  });
});

describe('the list order in the address', () => {
  it('writes the order only when it differs from the default', () => {
    expect(addressOf(CharacterListState.parse({}))).toStrictEqual({});
    expect(addressOf(CharacterListState.parse({ sort: 'level', direction: 'desc' }))).toStrictEqual({
      sort: 'level',
      direction: 'desc',
    });
  });

  it('reads the order and leaves out one that does not read', () => {
    expect(listStateFromParams(convertToParamMap({ sort: 'updated-at', direction: 'desc' }))).toMatchObject({
      sort: CharacterSort.UpdatedAt,
      direction: SortDirection.Desc,
    });
    expect(listStateFromParams(convertToParamMap({ sort: 'class' })).sort).toBe(CharacterSort.CreatedAt);
  });

  it('shows the order as the table sorting and back', () => {
    const state = CharacterListState.parse({ sort: 'updated-at', direction: 'desc', page: 3, name: 'ka' });
    const sorting = sortingFromListState(state);
    expect(sorting).toStrictEqual([{ column: 'updated', descending: true }]);
    expect(withTableSorting(CharacterListState.parse({ name: 'ka' }), sorting)).toMatchObject({
      sort: CharacterSort.UpdatedAt,
      direction: SortDirection.Desc,
      page: FIRST_PAGE,
      name: 'ka',
    });
  });

  it('returns to the default order when the sorting is cleared or names a column the server cannot order', () => {
    const state = CharacterListState.parse({ sort: 'name' });
    expect(withTableSorting(state, [])).toMatchObject({ sort: CharacterSort.CreatedAt, direction: SortDirection.Asc });
    expect(withTableSorting(state, [{ column: 'class', descending: false }]).sort).toBe(CharacterSort.CreatedAt);
    expect(sortingFromListState(CharacterListState.parse({}))).toStrictEqual([]);
  });
});

describe('page count', () => {
  it.each([
    [0, 24, 1],
    [24, 24, 1],
    [25, 24, 2],
    [50, 24, 3],
  ])('%i characters at %i a page fill %i', (total, size, pages) => {
    expect(pageCount(total, size)).toBe(pages);
  });
});
