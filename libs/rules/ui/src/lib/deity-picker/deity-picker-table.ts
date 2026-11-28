import type { PickerSort } from '@pioneer/frontier/data';

import type { DeityPickerRow } from './deity-picker-row';

export const deityRowValue = (row: DeityPickerRow): string => row.id;
export const deityRowLabel = (row: DeityPickerRow): string => row.name;
export const deityRowDisabled = (row: DeityPickerRow): string | undefined => row.disabledReason;

/** The rows whose name holds `query`, by name when asked; unsorted, the row that picks no deity stays first. */
export function shownDeityRows(
  rows: ReadonlyArray<DeityPickerRow>,
  query: string,
  sort: PickerSort | undefined,
): ReadonlyArray<DeityPickerRow> {
  const needle = query.trim().toLocaleLowerCase();
  const matching = rows.filter((row) => row.name.toLocaleLowerCase().includes(needle));

  if (sort === undefined) {
    return matching;
  }

  return matching.toSorted((left, right) => {
    const order = left.name.localeCompare(right.name, undefined, { sensitivity: 'base' });

    return sort.descending ? -order : order;
  });
}
