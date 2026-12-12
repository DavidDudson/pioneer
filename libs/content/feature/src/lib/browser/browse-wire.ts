import type { FilterCondition } from '@pioneer/frontier';
import type { TableViewSort } from '@pioneer/frontier/data';
import { ContentSort } from '@pioneer/rules/rule-elements';
import { SortDirection } from '@pioneer/shared/kernel';
import type { FilterCondition as WireCondition } from '@pioneer/shared/kernel';

import { BrowseColumn } from './browse-column';

/** The filter bar's chips as the server reads them: the same operators, under `property` rather than `field`. */
export function wireFilters(conditions: ReadonlyArray<FilterCondition>): Array<WireCondition> {
  return conditions.map(({ field, operator, values }) => ({ property: field, operator, values: [...values] }));
}

/** The columns the database can order the list by, and what each sorts on. */
const SERVER_SORTS = new Map<string, ContentSort>([
  [BrowseColumn.Name, ContentSort.Name],
  [BrowseColumn.Level, ContentSort.Level],
  [BrowseColumn.Kind, ContentSort.Kind],
]);

/** Whether the database orders the list by column `id`. */
export function sortsOnServer(id: string): boolean {
  return SERVER_SORTS.has(id);
}

/** The order the server is asked for. */
export interface WireSort {
  readonly sort: ContentSort | undefined;
  readonly direction: SortDirection;
}

/** The first sorted column the database can sort by, or the server's default order (by name). */
export function wireSort(sorting: ReadonlyArray<TableViewSort>): WireSort {
  const first = sorting.find(({ column }) => sortsOnServer(column));

  return {
    sort: first === undefined ? undefined : SERVER_SORTS.get(first.column),
    direction: first?.descending === true ? SortDirection.Desc : SortDirection.Asc,
  };
}
