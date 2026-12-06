import { CharacterListQuery, CharacterSort } from '@pioneer/character/domain';
import type { TableViewSort } from '@pioneer/frontier/data';
import { SortDirection } from '@pioneer/shared/kernel';

import { CharacterPropertyId } from './character-properties';

/** The order the server lists in: a sort and the way round. */
export interface CharacterOrder {
  readonly sort: CharacterSort;
  readonly direction: SortDirection;
}

/** The order the API gives with none asked for. */
export const DEFAULT_ORDER: CharacterOrder = CharacterListQuery.parse({});

/** The list's server orders by the property that shows them; a property outside this map does not sort the list. */
const SORT_OF_PROPERTY: ReadonlyMap<string, CharacterSort> = new Map<string, CharacterSort>([
  [CharacterPropertyId.Name, CharacterSort.Name],
  [CharacterPropertyId.Level, CharacterSort.Level],
  [CharacterPropertyId.Updated, CharacterSort.UpdatedAt],
]);

/** The order the first of `sorting` the server can order by asks for; none restores the default order. */
export function orderOfSorting(sorting: ReadonlyArray<TableViewSort>): CharacterOrder {
  for (const { column, descending } of sorting) {
    const sort = SORT_OF_PROPERTY.get(column);

    if (sort !== undefined) {
      return { sort, direction: descending ? SortDirection.Desc : SortDirection.Asc };
    }
  }

  return DEFAULT_ORDER;
}
