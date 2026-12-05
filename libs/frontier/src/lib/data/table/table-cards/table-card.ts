import type { Cell, RowData } from '@tanstack/angular-table';

import { dataCellVariants } from '../../cell/data-cell.variants';
import type { TableFeatureSet } from '../table-features';
import { columnAlign } from '../table-parts';

/** How many properties after the title a card shows as terms; the rest wait in its disclosure. */
export const CARD_TERMS = 3;

/** The `md` container size in rem (40): below this width a table lays its rows out as cards. */
export const CARD_BELOW_REM = 40;

/** The root font size to read `rem` in when the page gives none. */
const DEFAULT_ROOT_PX = 16;

export type TableCell<TData extends RowData> = Cell<TableFeatureSet, TData>;

/** One row as a card: the first visible cell is the title, the next few are terms, the rest are disclosed. */
export interface RowCard<TData extends RowData> {
  readonly id: string;
  readonly title: TableCell<TData> | undefined;
  readonly terms: ReadonlyArray<TableCell<TData>>;
  readonly more: ReadonlyArray<TableCell<TData>>;
}

/** A card's title cell: the shared data cell in its card role, aligned as its column is. */
export function cardTitleClasses<TData extends RowData>(cell: TableCell<TData>): string {
  return dataCellVariants({ role: 'card', align: columnAlign(cell.column) });
}

/** Splits a row's visible cells, already in the table's ordered visible list, into a card. */
export function toRowCard<TData extends RowData>(id: string, cells: ReadonlyArray<TableCell<TData>>): RowCard<TData> {
  const [title, ...others] = cells;

  return { id, title, terms: others.slice(0, CARD_TERMS), more: others.slice(CARD_TERMS) };
}

/** Whether a table `width` px wide, on a root font of `rootPx`, is below `md`. An unmeasured table is a grid. */
export function isCardWidth(width: number | undefined, rootPx: number): boolean {
  const root = Number.isFinite(rootPx) && rootPx > 0 ? rootPx : DEFAULT_ROOT_PX;

  return width !== undefined && width < CARD_BELOW_REM * root;
}
