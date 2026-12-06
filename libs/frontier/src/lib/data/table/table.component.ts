import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { FlexRender, injectTable } from '@tanstack/angular-table';
import type { RowData, SortingState, Updater } from '@tanstack/angular-table';

import { Button } from '../../actions/button/button.component';
import { Skeleton } from '../../feedback/skeleton/skeleton.component';
import { RovingFocusItem } from '../../focus/roving-focus-item.directive';
import { RovingFocus } from '../../focus/roving-focus.directive';
import { injectTranslate } from '../../locale/inject-translate';
import { DataCellAlign } from '../cell/data-cell.variants';
import { TableDensity } from '../table-view/table-view-store';
import type { TableViewSort } from '../table-view/table-view.types';
import { TableHeaderCell } from './header-cell/header-cell.component';
import { SKELETON_ROWS, TableBody } from './table-body';
import { toRowCard } from './table-cards/table-card';
import { injectCardMode } from './table-cards/table-card-mode';
import { TableCards } from './table-cards/table-cards.component';
import { TableDensityControl } from './table-density/table-density.component';
import { TABLE_FEATURES } from './table-features';
import type { TableColumn, TableFeatureSet } from './table-features';
import { TableNotice } from './table-notice/table-notice.component';
import {
  captionVariants,
  cellVariants,
  columnAlign,
  columnSkeletonWidth,
  densitySwitchVariants,
  describeColumn,
  footerVariants,
  headerCellVariants,
  headerPin,
  resolveVisible,
  scrollerVariants,
  statusClasses,
  tableClasses,
} from './table-parts';
import type { CellColumn } from './table-parts';
import { sortAfter, toSortingState } from './table-sort';

/** `aria-rowcount` for a grid whose total is not known. */
const UNKNOWN_ROWS = -1;

const TableMessage = {
  LoadMore: 'frontier.table.loadMore',
  LoadingMore: 'frontier.table.loadingMore',
  Loading: 'frontier.async.loading',
  Empty: 'frontier.async.empty',
  NoMatches: 'frontier.async.noMatches',
} as const;

/**
 * A data table on TanStack Table: semantic `<table>`, token styling and
 * click-to-sort headers. Columns come from `tableColumns<Row>()`; keep them
 * and `data` stable (a `computed`, not an inline array). Narrow containers
 * scroll the table sideways inside itself, never the page.
 *
 * `[(visibleColumns)]` is the ids of the shown columns, in the order they are shown; it stays `undefined` until the
 * user changes it, which means every column not `defaultHidden`, in schema order. A column that is not `hideable`
 * is always shown, and at least one column always stays visible. The choice is made in `fr-view-options`, or from a
 * header's menu, which can hide a column. `[(sorting)]` is the sorted
 * columns, so a page can keep them in its URL (see `injectTableView`). Pressing a header with Shift held adds the
 * column to the sort instead of replacing it, and each sorted column shows its place once there are several.
 *
 * A table over a server's list sets `manualSorting` (the rows arrive sorted; `sorting` only reports the choice) and
 * `hasMore`: a *Load more* button follows the rows and emits `loadMore`, busy while `loadingMore`.
 * While the first rows load (`loading`) the body is a skeleton with one cell per visible column, never a spinner.
 * With no rows, `failed` shows an inline error and *Retry* (`retried`), and otherwise an empty state that offers
 * *Clear filters* (`cleared`) when `filtered`. Rows already loaded stay on screen whatever these say.
 * `stickyHeader` and `stickyFirstColumn` keep the header row and the first column in view as the table scrolls.
 *
 * Below the table's own `md` container size the rows reflow as cards, so a phone never scrolls sideways: the first
 * visible column is the card's title, the next three are terms drawn with the same cells, and any others sit in a
 * disclosure. Cards follow the same ordered visible list as the grid. The headers, and so click-to-sort, belong to
 * the grid: a page that needs an order on a phone sets `sorting` itself.
 */
@Component({
  selector: 'fr-table',
  imports: [
    Button,
    FlexRender,
    RovingFocus,
    RovingFocusItem,
    Skeleton,
    TableCards,
    TableDensityControl,
    TableHeaderCell,
    TableNotice,
  ],
  templateUrl: './table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Table<TData extends RowData> {
  public readonly data = input.required<ReadonlyArray<TData>>();
  public readonly columns = input.required<ReadonlyArray<TableColumn<TData>>>();
  /** Accessible name; shown above the table unless `hideCaption`. */
  public readonly caption = input.required<string>();
  public readonly hideCaption = input(false, { transform: booleanAttribute });
  public readonly rowId = input<((row: TData) => string) | undefined>(undefined);
  /** Ids of the shown columns, in order; `undefined` is every column not `defaultHidden`, in schema order. */
  public readonly visibleColumns = model<ReadonlyArray<string> | undefined>(undefined);
  /** The sorted columns, first wins; pressing a header changes it. Empty is the order of `data`. */
  public readonly sorting = model<ReadonlyArray<TableViewSort>>([]);
  /** Row spacing. Comfortable until the user picks compact (`showDensity`) or the page sets it. */
  public readonly density = model<TableDensity>(TableDensity.Comfortable);
  /** The rows come in the order `sorting` asks for, from the server: the table reports a sort and does not apply it. */
  public readonly manualSorting = input(false, { transform: booleanAttribute });
  /** There are more rows to fetch: shows *Load more* after the rows. */
  public readonly hasMore = input(false, { transform: booleanAttribute });
  /** The next rows are on their way: *Load more* is busy and presses are ignored. */
  public readonly loadingMore = input(false, { transform: booleanAttribute });
  /** Keeps the header row at the top of the table's own scroll area. */
  public readonly stickyHeader = input(false, { transform: booleanAttribute });
  /** Keeps the first column at the start while the table scrolls sideways. */
  public readonly stickyFirstColumn = input(false, { transform: booleanAttribute });
  /** The first rows are on their way: the body is a skeleton, one cell per visible column. */
  public readonly loading = input(false, { transform: booleanAttribute });
  /** The rows could not be loaded: the body is an inline error with *Retry*. */
  public readonly failed = input(false, { transform: booleanAttribute });
  /** A filter or search is narrowing the rows: an empty table offers *Clear filters*. */
  public readonly filtered = input(false, { transform: booleanAttribute });
  /** The user asked for the next rows. */
  public readonly loadMore = output();
  /** The user pressed *Retry* after a failed load. */
  public readonly retried = output();
  /** The user pressed *Clear filters* on the empty state. */
  public readonly cleared = output();
  /** The user chose *Add filter* in a column's menu: the id of the column, for a page that owns the filters. */
  public readonly filterRequested = output<string>();
  /** Shows the *Row density* switch above the table. */
  public readonly showDensity = input(false, { transform: booleanAttribute });

  /** Every column, with what visibility needs of it. Read from the definitions, before the table exists. */
  private readonly known = computed(() => this.columns().flatMap((column) => describeColumn(column)));

  /** The ids of the shown columns, in order. */
  protected readonly visible = computed(() => resolveVisible(this.known(), this.visibleColumns()));
  private readonly hiddenIds = computed(() => {
    const shown = new Set(this.visible());

    return this.known()
      .filter((column) => !shown.has(column.id))
      .map((column) => column.id);
  });

  protected readonly table = injectTable<TableFeatureSet, TData>(() => {
    const rowId = this.rowId();

    const options = {
      features: TABLE_FEATURES,
      columns: [...this.columns()],
      data: [...this.data()],
      manualSorting: this.manualSorting(),
      state: {
        columnVisibility: Object.fromEntries(this.hiddenIds().map((id) => [id, false])),
        columnOrder: [...this.visible(), ...this.hiddenIds()],
        sorting: toSortingState(this.sorting()),
      },
      onSortingChange: (updater: Updater<SortingState>): void => {
        this.sorting.set(sortAfter(this.sorting(), updater));
      },
    };

    return rowId === undefined ? options : { ...options, getRowId: rowId };
  });

  protected readonly scrollerClasses = computed(() =>
    scrollerVariants({ stickyHeader: this.stickyHeader(), pinned: this.stickyHeader() || this.stickyFirstColumn() }),
  );
  protected readonly footerClasses = computed(() =>
    footerVariants({ shown: this.hasMore() && this.body() === TableBody.Rows }),
  );
  /** Below the `md` container size the rows are cards. */
  protected readonly cardMode = injectCardMode();
  /** Each row as a card, from the same visible cells the grid renders. */
  protected readonly cards = computed(() =>
    this.cardMode() ? this.table.getRowModel().rows.map((row) => toRowCard<TData>(row.id, row.getVisibleCells())) : [],
  );
  protected readonly tableClasses = tableClasses;
  protected readonly densitySwitchClasses = computed(() => densitySwitchVariants({ shown: this.showDensity() }));
  protected readonly loadMoreLabel = computed(() => {
    const translate = this.#translate();

    return translate(this.loadingMore() ? TableMessage.LoadingMore : TableMessage.LoadMore);
  });
  protected readonly statusClasses = statusClasses;
  /** Rows already loaded stay on screen. With none, loading wins over a failure, which wins over empty. */
  protected readonly body = computed<TableBody>(() => {
    if (this.data().length > 0) {
      return TableBody.Rows;
    }

    if (this.loading()) {
      return TableBody.Loading;
    }

    return this.failed() ? TableBody.Failed : TableBody.Empty;
  });
  /** One cell spans every visible column, so a message sits across the whole table. */
  protected readonly columnCount = computed(() => Math.max(this.visible().length, 1));
  protected readonly headerRowCount = computed(() => this.table.getHeaderGroups().length);
  /** -1 while more rows can be fetched: the total is unknown. */
  protected readonly rowCount = computed(() => {
    const body = this.body();

    if (body === TableBody.Rows) {
      return this.hasMore() ? UNKNOWN_ROWS : this.headerRowCount() + this.table.getRowModel().rows.length;
    }

    return this.headerRowCount() + (body === TableBody.Loading ? this.skeletonRows.length : 1);
  });
  protected readonly busy = computed(() =>
    this.body() === TableBody.Loading || this.loadingMore() ? 'true' : undefined,
  );
  protected readonly TableBody = TableBody;
  protected readonly skeletonRows = SKELETON_ROWS;
  /** Said to a screen reader while rows load, and nothing otherwise. */
  protected readonly status = computed(() => {
    const translate = this.#translate();
    const body = this.body();

    if (body === TableBody.Loading) {
      return translate(TableMessage.Loading);
    }

    if (body === TableBody.Empty) {
      return translate(this.filtered() ? TableMessage.NoMatches : TableMessage.Empty);
    }

    return this.loadingMore() ? this.loadMoreLabel() : '';
  });

  protected headerClass(first: boolean, column: CellColumn): string {
    const pin = headerPin(this.stickyHeader(), first && this.stickyFirstColumn());

    return headerCellVariants({ density: this.density(), align: columnAlign(column), pin });
  }

  protected cellClass(first: boolean, column?: CellColumn): string {
    const pin = first && this.stickyFirstColumn() ? 'column' : 'none';
    const align = column === undefined ? DataCellAlign.Start : columnAlign(column);

    return cellVariants({ density: this.density(), align, pin });
  }

  protected readonly skeletonWidth = columnSkeletonWidth;

  protected readonly captionClasses = computed(() => captionVariants({ hidden: this.hideCaption() }));

  readonly #translate = injectTranslate();

  /** Whether the header menu offers *Hide column*: the column can be hidden and is not the last one shown. */
  protected canHide(id: string): boolean {
    const column = this.known().find((known) => known.id === id);

    return column?.hideable === true && this.visible().length > 1;
  }

  protected hide(id: string): void {
    this.visibleColumns.set(this.visible().filter((shown) => shown !== id));
  }
}
