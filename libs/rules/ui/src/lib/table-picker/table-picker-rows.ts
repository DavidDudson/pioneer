import { findPropertyKind } from '@pioneer/frontier/data';
import type { PickerSort, PropertyContext, PropertyDescriptor, PropertyKindMap } from '@pioneer/frontier/data';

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

/** What is shown of the rows: the text their name holds and the order asked for, if any. */
export interface RowView {
  readonly query: string;
  readonly sort: PickerSort | undefined;
}

/** How two rows order by a column: its kind's compare on its property's value; a column no property names ties. */
function comparerFor<TRow extends NamedRow>(
  column: string,
  order: RowSorting<TRow>,
): (left: TRow, right: TRow) => number {
  const property = order.properties.find(({ id }) => id === column);

  if (property === undefined) {
    return () => 0;
  }

  const kind = findPropertyKind(order.kinds, property.kind);

  return (left, right) => kind.compare(property.value(left), property.value(right), order.context);
}

/**
 * The rows whose name holds the query, in the order asked for: by the sort column's kind, then by name. Unsorted, the
 * rows keep the order they were given.
 */
export function shownTableRows<TRow extends NamedRow>(
  rows: ReadonlyArray<TRow>,
  { query, sort }: RowView,
  order: RowSorting<TRow>,
): ReadonlyArray<TRow> {
  const needle = query.trim().toLocaleLowerCase();
  const matching = rows.filter((row) => row.name.toLocaleLowerCase().includes(needle));

  if (sort === undefined) {
    return matching;
  }

  const byColumn = comparerFor(sort.column, order);

  return matching.toSorted((left, right) => {
    const ordered = byColumn(left, right) || order.context.compareText(left.name, right.name);

    return sort.descending ? -ordered : ordered;
  });
}
