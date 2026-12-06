import { computed, signal } from '@angular/core';
import type { Signal, WritableSignal } from '@angular/core';
import { findPropertyKind } from '@pioneer/frontier/data';
import type { PickerSort, PropertyDescriptor, TableFromPropertiesOptions } from '@pioneer/frontier/data';

/**
 * How a list is searched and ordered in the page: the text a query reads, how two rows order by a column, and how
 * ties compare. The one sorting engine of the pickers; `propertyOrder` builds it from the properties the columns show.
 */
export interface RowOrder<TRow> {
  readonly text: (row: TRow) => string;
  /** How two rows order by `column`: its property's kind compares the values; a column no property names ties. */
  readonly comparer: (column: string) => (left: TRow, right: TRow) => number;
  readonly compareText: (left: string, right: string) => number;
}

/** What the picker asked for: the words typed and the column ordered by, if any. */
export interface RowView {
  readonly query: string;
  readonly sort: PickerSort | undefined;
}

/**
 * The order of rows read through their properties: a column sorts by its property's kind, so a table and a picker
 * agree, and the text settles ties in the viewer's locale.
 */
export function propertyOrder<TRow>(
  properties: ReadonlyArray<PropertyDescriptor<TRow>>,
  text: (row: TRow) => string,
  options: TableFromPropertiesOptions,
): RowOrder<TRow> {
  return {
    text,
    compareText: options.context.compareText,
    comparer: (column) => {
      const property = properties.find(({ id }) => id === column);

      if (property === undefined) {
        return () => 0;
      }

      const kind = findPropertyKind(options.kinds, property.kind);

      return (left, right) => kind.compare(property.value(left), property.value(right), options.context);
    },
  };
}

/** The rows whose text holds the query, in the order asked for, then by their text. Unsorted, rows keep their order. */
export function shownRows<TRow>(rows: ReadonlyArray<TRow>, view: RowView, order: RowOrder<TRow>): ReadonlyArray<TRow> {
  const needle = view.query.trim().toLocaleLowerCase();
  const matching = rows.filter((row) => order.text(row).toLocaleLowerCase().includes(needle));
  const { sort } = view;

  if (sort === undefined) {
    return matching;
  }

  const byColumn = order.comparer(sort.column);

  return matching.toSorted((left, right) => {
    const ordered = byColumn(left, right) || order.compareText(order.text(left), order.text(right));

    return sort.descending ? -ordered : ordered;
  });
}

/** A short list a picker shows: the query and sort the picker reports, and the rows they leave. Held by the page. */
export class PickerRows<TRow> {
  public readonly all: Signal<ReadonlyArray<TRow>>;
  public readonly query: WritableSignal<string> = signal('');
  public readonly ordering: WritableSignal<PickerSort | undefined> = signal(undefined);
  public readonly shown: Signal<ReadonlyArray<TRow>>;

  public constructor(all: Signal<ReadonlyArray<TRow>>, order: RowOrder<TRow>) {
    this.all = all;
    this.shown = computed(() => shownRows(this.all(), { query: this.query(), sort: this.ordering() }, order));
  }
}
