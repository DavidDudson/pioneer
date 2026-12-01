import type { PropertyContext, PropertyDescriptor, PropertyKindMap } from '@pioneer/frontier/data';

import { propertyOrder, shownRows } from '../option-picker/picker-rows';
import type { RowView } from '../option-picker/picker-rows';

/** What a row needs to be picked, searched and sorted by name. */
export interface NamedRow {
  readonly id: string;
  readonly name: string;
  readonly disabledReason: string | undefined;
}

export const rowValue = (row: NamedRow): string => row.id;
export const rowLabel = (row: NamedRow): string => row.name;
export const rowDisabled = (row: NamedRow): string | undefined => row.disabledReason;

/** What orders rows: the properties a sort column is looked up in, and the language to compare in. */
export interface RowSorting<TRow extends NamedRow> {
  readonly properties: ReadonlyArray<PropertyDescriptor<TRow>>;
  readonly kinds: PropertyKindMap;
  readonly context: PropertyContext;
}

/**
 * The rows whose name holds the query, in the order asked for: by the sort column's kind, then by name. Unsorted, the
 * rows keep the order they were given.
 */
export function shownTableRows<TRow extends NamedRow>(
  rows: ReadonlyArray<TRow>,
  view: RowView,
  order: RowSorting<TRow>,
): ReadonlyArray<TRow> {
  return shownRows(rows, view, propertyOrder(order.properties, rowLabel, order));
}
