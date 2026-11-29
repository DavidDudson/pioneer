import {
  columnOrderingFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
} from '@tanstack/angular-table';
import type { ColumnDef, ColumnHelper, Header, RowData } from '@tanstack/angular-table';
import * as z from 'zod';

import type { Size } from '../../tokens';
import type { DataCellAlign } from '../cell/data-cell.variants';

/** What a column says about itself beyond its cells. */
export interface FrontierColumnMeta {
  /** How wide the column is where rows are laid out without a table (`fr-picker`); `fr-table` sizes by content. */
  readonly width?: Size;
  /** Which edge its cells sit against: numbers on the end. Start unless set. */
  readonly align?: DataCellAlign;
  /** Whether the table's *Columns* panel can hide it. Off unless set; `defaultHidden` implies it. */
  readonly hideable?: boolean;
  /** Hidden until the user shows it, when the table has no remembered choice. */
  readonly defaultHidden?: boolean;
  /** Whether the header menu offers *Add filter*, which the table reports as `filterRequested`. */
  readonly filterable?: boolean;
  /** The short code a table view's query string uses in place of the column id. */
  readonly code?: string;
  /** A message key naming the group *View options* lists the column under. Ungrouped columns share one heading. */
  readonly group?: string;
}

/** The phantom value that gives `columnMeta` its type. */
const COLUMN_META: FrontierColumnMeta = {};

/** The features every frontier table has: client-side sorting, and column visibility and order. */
export const TABLE_FEATURES = tableFeatures({
  columnMeta: COLUMN_META,
  columnOrderingFeature,
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});

export type TableFeatureSet = typeof TABLE_FEATURES;

export type TableColumn<TData extends RowData> = ColumnDef<TableFeatureSet, TData>;

/** A header that is a message key: any other header (a component, for rich text) is not translated. */
export const HEADER_KEY = z.string();

export type TableHeader<TData extends RowData> = Header<TableFeatureSet, TData>;

/** Typed column builder for `fr-table`: `const col = tableColumns<Row>(); col.columns([col.accessor('name', …)])`. */
export function tableColumns<TData extends RowData>(): ColumnHelper<TableFeatureSet, TData> {
  return createColumnHelper<TableFeatureSet, TData>();
}
