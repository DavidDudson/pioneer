import type { RowData } from '@tanstack/angular-table';
import { cva, cx } from 'class-variance-authority';

import type { SkeletonWidth } from '../../feedback/skeleton/skeleton.component';
import { elevationVariants, figureClasses } from '../../tokens';
import { cellSkeletonWidth, DataCellAlign, dataCellVariants, DataCellWidth } from '../cell/data-cell.variants';
import type { DataCellDensity } from '../cell/data-cell.variants';
import { HEADER_KEY } from './table-features';
import type { FrontierColumnMeta, TableColumn } from './table-features';

/** `isolate` keeps the pinned cells' z-index inside the table; a sticky header needs a height to scroll under. */
export const scrollerVariants = cva('block w-full overflow-x-auto', {
  variants: {
    stickyHeader: { true: 'max-h-picker overflow-y-auto', false: '' },
    pinned: { true: 'isolate', false: '' },
  },
});

export const footerVariants = cva('justify-center pt-sm', { variants: { shown: { true: 'flex', false: 'hidden' } } });
export const statusClasses = cva('sr-only')();
export const tableClasses = cva(['w-full border-collapse font-ui text-body', figureClasses])();

export const captionVariants = cva('pb-xs text-start text-label font-medium text-fg-muted', {
  variants: { hidden: { true: 'sr-only', false: '' } },
});

const headerCellPinVariants = cva(`border-b ${elevationVariants.raised}`, {
  variants: {
    /** The header row stays at the top, the first column at the start; where they cross, the corner stays over both. */
    pin: {
      none: '',
      header: 'sticky top-none z-sticky',
      column: 'sticky start-none z-sticky',
      corner: 'sticky start-none top-none z-overlay',
    },
  },
});

/** What a table cell adds to the shared data cell: its density and the column's alignment. */
interface TableCellOptions {
  readonly density: DataCellDensity;
  readonly align: DataCellAlign;
}

export function headerCellVariants(options: HeaderCellOptions): string {
  return cx(
    dataCellVariants({ role: 'header', density: options.density, align: options.align }),
    headerCellPinVariants({ pin: options.pin }),
  );
}

export const densitySwitchVariants = cva('pb-xs', { variants: { shown: { true: '', false: 'hidden' } } });

const cellPinVariants = cva('border-b border-line-subtle', {
  variants: { pin: { none: '', column: 'sticky start-none z-sticky bg-elevation-flat' } },
});

type CellPin = 'none' | 'column';

export interface BodyCellOptions extends TableCellOptions {
  readonly pin: CellPin;
}

export interface HeaderCellOptions extends TableCellOptions {
  readonly pin: HeaderPin;
}

export function cellVariants(options: BodyCellOptions): string {
  return cx(
    dataCellVariants({ role: 'body', density: options.density, align: options.align }),
    cellPinVariants({ pin: options.pin }),
  );
}

/** What the *Columns* control needs to know of a column. */
export interface KnownColumn {
  readonly id: string;
  /** The header's message key, or the id for a header that is not one. */
  readonly label: string;
  /** Whether `label` is a message key, so a header that is not one is shown as it is. */
  readonly translated: boolean;
  readonly hideable: boolean;
  readonly defaultHidden: boolean;
  /** A message key for the heading *View options* lists the column under; none for an ungrouped column. */
  readonly group: string | undefined;
}

/** A column's id, or nothing for a column with none (a group, or a display column given no id). */
export function describeColumn<TData extends RowData>(column: TableColumn<TData>): Array<KnownColumn> {
  const id = column.id ?? ('accessorKey' in column ? String(column.accessorKey) : undefined);

  if (id === undefined) {
    return [];
  }

  const header = HEADER_KEY.safeParse(column.header);

  return [
    {
      id,
      label: header.success ? header.data : id,
      translated: header.success,
      hideable: column.meta?.hideable === true || column.meta?.defaultHidden === true,
      defaultHidden: column.meta?.defaultHidden === true,
      group: column.meta?.group,
    },
  ];
}

export type HeaderPin = 'none' | 'header' | 'column' | 'corner';

/** How the first header cell is pinned: over both directions at the corner. */
export function headerPin(header: boolean, column: boolean): HeaderPin {
  if (header && column) {
    return 'corner';
  }

  if (header) {
    return 'header';
  }

  return column ? 'column' : 'none';
}

export function sameIds(left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean {
  return left.length === right.length && left.every((id, index) => right[index] === id);
}

/** The columns shown when nothing was chosen: every one not hidden by default, in schema order. */
export function defaultVisible(known: ReadonlyArray<KnownColumn>): ReadonlyArray<string> {
  return known.flatMap((column) => (column.defaultHidden ? [] : [column.id]));
}

/**
 * The ordered ids of the shown columns. `wanted` is the choice (`undefined` is the defaults): ids this table does not
 * know and repeats are dropped, and a column that cannot be hidden and is not listed is put back at its schema
 * position, before the first listed column that follows it. A choice that leaves nothing shown is the defaults, so a table never empties.
 */
export function resolveVisible(
  known: ReadonlyArray<KnownColumn>,
  wanted: ReadonlyArray<string> | undefined,
): ReadonlyArray<string> {
  const defaults = defaultVisible(known);

  if (wanted === undefined) {
    return defaults;
  }

  const ids = new Set(known.map((column) => column.id));
  const chosen = [...new Set(wanted)].filter((id) => ids.has(id));

  for (const [index, column] of known.entries()) {
    if (!column.hideable && !chosen.includes(column.id)) {
      const later = new Set(known.slice(index + 1).map((candidate) => candidate.id));
      const before = chosen.findIndex((id) => later.has(id));

      chosen.splice(before === -1 ? chosen.length : before, 0, column.id);
    }
  }

  return chosen.length === 0 ? defaults : chosen;
}

/** A column, as far as its cells are concerned. */
export interface CellColumn {
  readonly columnDef: { readonly meta?: FrontierColumnMeta | undefined };
}

/** Which edge the column's cells sit against: start unless its meta says otherwise. */
export function columnAlign(column: CellColumn): DataCellAlign {
  return column.columnDef.meta?.align ?? DataCellAlign.Start;
}

/** The skeleton bar for a column's cells, from the width its meta gives. */
export function columnSkeletonWidth(column: CellColumn): SkeletonWidth {
  return cellSkeletonWidth(column.columnDef.meta?.width ?? DataCellWidth.Auto);
}
