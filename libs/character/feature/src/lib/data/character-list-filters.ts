import type { ParamMap, Params } from '@angular/router';
import { CharacterListState, CharacterSort, FIRST_PAGE } from '@pioneer/character/domain';
import type { TableViewSort } from '@pioneer/frontier/data';
import { SortDirection } from '@pioneer/shared/kernel';

import { CharacterPropertyId } from './character-properties';

/** The query-string keys the list's state lives under, one per filter and the page. */
const STATE_KEYS = ['minLevel', 'maxLevel', 'classId', 'ancestry', 'name', 'page', 'sort', 'direction'] as const;

/**
 * The list's state as the address holds it. A key that does not read (a page of "next", a level of 40) is left out, so
 * a mangled link opens the list as it is by default rather than failing.
 */
export function listStateFromParams(params: ParamMap): CharacterListState {
  const kept: Record<string, string> = {};

  for (const key of STATE_KEYS) {
    const value = params.get(key);
    const reads = value !== null && CharacterListState.shape[key].safeParse(value).success;

    if (reads) {
      kept[key] = value;
    }
  }

  return CharacterListState.parse(kept);
}

/**
 * The query parameters for `state`: only what differs from the default list, so an unfiltered first page has none.
 * A key that is absent is `undefined`, which navigation leaves out of the address.
 */
export function paramsFromListState(state: CharacterListState): Params {
  return {
    minLevel: state.minLevel,
    maxLevel: state.maxLevel,
    classId: state.classId,
    ancestry: state.ancestry,
    name: state.name,
    page: state.page === FIRST_PAGE ? undefined : state.page,
    sort: state.sort === CharacterSort.CreatedAt ? undefined : state.sort,
    direction: state.direction === SortDirection.Asc ? undefined : state.direction,
  };
}

/** The list's server orders by the property that shows them; a property outside this map does not sort the list. */
const SORT_OF_PROPERTY: ReadonlyMap<string, CharacterSort> = new Map<string, CharacterSort>([
  [CharacterPropertyId.Name, CharacterSort.Name],
  [CharacterPropertyId.Level, CharacterSort.Level],
  [CharacterPropertyId.Updated, CharacterSort.UpdatedAt],
]);

/** The table's sorting for `state`: none while the list is in its default order, by creation. */
export function sortingFromListState(state: CharacterListState): ReadonlyArray<TableViewSort> {
  const column = [...SORT_OF_PROPERTY].find((entry) => entry[1] === state.sort)?.[0];

  return state.sort === CharacterSort.CreatedAt || column === undefined
    ? []
    : [{ column, descending: state.direction === SortDirection.Desc }];
}

/** `state` ordered by the first of `sorting` the server can order by; none restores the default order. */
export function withTableSorting(state: CharacterListState, sorting: ReadonlyArray<TableViewSort>): CharacterListState {
  const first = sorting.find((entry) => SORT_OF_PROPERTY.has(entry.column));
  const sort = first === undefined ? undefined : SORT_OF_PROPERTY.get(first.column);

  if (first === undefined || sort === undefined) {
    return { ...state, sort: CharacterSort.CreatedAt, direction: SortDirection.Asc, page: FIRST_PAGE };
  }

  return { ...state, sort, direction: first.descending ? SortDirection.Desc : SortDirection.Asc, page: FIRST_PAGE };
}

/** Whether any filter narrows the list; the page does not. */
export function isFiltered(state: CharacterListState): boolean {
  return (
    state.minLevel !== undefined ||
    state.maxLevel !== undefined ||
    state.classId !== undefined ||
    state.ancestry !== undefined ||
    state.name !== undefined
  );
}

/** How many pages `total` characters fill at `pageSize` a page; at least one, so an empty list is "page 1 of 1". */
export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}
