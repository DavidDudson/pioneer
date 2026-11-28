import type { LocaleFormat } from '@pioneer/frontier';
import type { PickerSort } from '@pioneer/frontier/data';
import type { MessageParams } from '@pioneer/shared/kernel';

import { OriginPickerColumn } from './origin-picker-row';
import type { AncestryPickerRow, BackgroundPickerRow, HeritagePickerRow } from './origin-picker-row';

/** Reads a message key in the active language. */
export type Say = (key: string, params?: MessageParams) => string;

/** What a row needs to be picked, searched and sorted by name. */
export interface NamedRow {
  readonly id: string;
  readonly name: string;
  readonly disabledReason: string | undefined;
}

export const originRowValue = (row: NamedRow): string => row.id;
export const originRowLabel = (row: NamedRow): string => row.name;
export const originRowDisabled = (row: NamedRow): string | undefined => row.disabledReason;

/** How an ancestry orders by a column: its hit points or speed, then name. */
function ancestryOrder(left: AncestryPickerRow, right: AncestryPickerRow, sort: PickerSort): number {
  if (sort.column === OriginPickerColumn.HitPoints) {
    return left.hitPoints - right.hitPoints;
  }

  if (sort.column === OriginPickerColumn.Speed) {
    return left.speed - right.speed;
  }

  return 0;
}

/** A column sort, with the language to compare in. */
export interface FormattedSort extends PickerSort {
  readonly format: LocaleFormat;
}

/** How shown rows are ordered: the sort asked for, if any, and the language to compare in. */
interface ShownView {
  readonly sort: PickerSort | undefined;
  readonly format: LocaleFormat;
}

/** The rows whose name holds `query`, in the order asked for; unsorted, in the order given. */
export type ShownRows<TRow> = (rows: ReadonlyArray<TRow>, query: string, view: ShownView) => ReadonlyArray<TRow>;

/** Rows searched by name and sorted by `compare`, then by name. */
export function shownBy<TRow extends NamedRow>(
  compare: (left: TRow, right: TRow, sort: FormattedSort) => number,
): ShownRows<TRow> {
  return (rows, query, { sort, format }) => {
    const needle = query.trim().toLocaleLowerCase();
    const matching = rows.filter((row) => row.name.toLocaleLowerCase().includes(needle));

    if (sort === undefined) {
      return matching;
    }

    const formatted: FormattedSort = { ...sort, format };

    return matching.toSorted((left, right) => {
      const order = compare(left, right, formatted) || format.compareNames(left.name, right.name);

      return sort.descending ? -order : order;
    });
  };
}

/** The ancestries whose name holds `query`, by name, hit points or speed when asked. */
export const shownAncestryRows: ShownRows<AncestryPickerRow> = shownBy(ancestryOrder);

/** The heritages whose name holds `query`, by name when asked. */
export const shownHeritageRows: ShownRows<HeritagePickerRow> = shownBy(() => 0);

/** The backgrounds whose name holds `query`, by name when asked. */
export const shownBackgroundRows: ShownRows<BackgroundPickerRow> = shownBy(() => 0);
