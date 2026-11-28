import type { PickerSort } from '@pioneer/frontier/data';

import { SpellPickerColumn } from './spell-picker-row';
import type { SpellPickerRow } from './spell-picker-row';

export const spellRowValue = (row: SpellPickerRow): string => row.id;
export const spellRowLabel = (row: SpellPickerRow): string => row.name;
export const spellRowDisabled = (row: SpellPickerRow): string | undefined => row.disabledReason;

/** Cantrips sort before rank 1. */
const sortRank = (row: SpellPickerRow): number => (row.cantrip ? 0 : row.rank);

function compare(left: SpellPickerRow, right: SpellPickerRow, sort: PickerSort): number {
  const order =
    sort.column === SpellPickerColumn.Rank
      ? sortRank(left) - sortRank(right)
      : left.name.localeCompare(right.name, undefined, { sensitivity: 'base' });

  return sort.descending ? -order : order;
}

/** The rows whose name holds `query`, in the order asked for: by name or rank. */
export function shownSpellRows(
  rows: ReadonlyArray<SpellPickerRow>,
  query: string,
  sort: PickerSort | undefined,
): ReadonlyArray<SpellPickerRow> {
  const needle = query.trim().toLocaleLowerCase();
  const matching = rows.filter((row) => row.name.toLocaleLowerCase().includes(needle));

  return sort === undefined ? matching : matching.toSorted((left, right) => compare(left, right, sort));
}
