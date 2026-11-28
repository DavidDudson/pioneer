import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { FlexRender, injectTable } from '@tanstack/angular-table';
import type { RowData, SortingState, Updater } from '@tanstack/angular-table';

import { Button } from '../../actions/button/button.component';
import { Skeleton } from '../../feedback/skeleton/skeleton.component';
import { RovingFocusItem } from '../../focus/roving-focus-item.directive';
import { RovingFocus } from '../../focus/roving-focus.directive';
import { injectTranslate } from '../../locale/inject-translate';
import { TableDensity } from '../table-view/table-view-store';
import type { TableViewSort } from '../table-view/table-view.types';
import { ColumnChooser } from './column-chooser/column-chooser.component';
import type { ColumnChoice, ColumnToggle } from './column-chooser/column-chooser.component';
import { TableHeaderCell } from './header-cell/header-cell.component';
import { SKELETON_ROWS, TableBody } from './table-body';
import { TableDensityControl } from './table-density/table-density.component';
import { TABLE_FEATURES } from './table-features';
import type { TableColumn, TableFeatureSet } from './table-features';
import { TableNotice } from './table-notice/table-notice.component';
import {
  captionVariants,
  cellVariants,
  densitySwitchVariants,
  describe,
  footerVariants,
  headerCellVariants,
  headerPin,
  sameIds,
  scrollerVariants,
  statusClasses,
  tableClasses,
} from './table-parts';
import type { PinnedClasses } from './table-parts';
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
 * Columns the schema marks `hideable` (or `defaultHidden`) can be shown and hidden from a *Columns* panel above
 * the table. `[(columnVisibility)]` is the ids of the hidden columns; it stays `undefined` until the user changes
 * it, which means each column's `defaultHidden`. At least one column always stays visible. `[(sorting)]` is the sorted
 * columns, so a page can keep them in its URL (see `injectTableView`). Pressing a header with Shift held adds the
 * column to the sort instead of replacing it, and each sorted column shows its place once there are several.
 *
 * A table over a server's list sets `manualSorting` (the rows arrive sorted; `sorting` only reports the choice) and
 * `hasMore`: a *Load more* button follows the rows and emits `loadMore`, busy while `loadingMore`.
 * While the first rows load (`loading`) the body is a skeleton with one cell per visible column, never a spinner.
 * With no rows, `failed` shows an inline error and *Retry* (`retried`), and otherwise an empty state that offers
 * *Clear filters* (`cleared`) when `filtered`. Rows already loaded stay on screen whatever these say.
 * `stickyHeader` and `stickyFirstColumn` keep the header row and the first column in view as the table scrolls.
 */
@Component({
  selector: 'fr-table',
  imports: [
    Button,
    ColumnChooser,
    FlexRender,
    RovingFocus,
    RovingFocusItem,
    Skeleton,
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
  /** Ids of the hidden columns; `undefined` is each column's `defaultHidden`. */
  public readonly columnVisibility = model<ReadonlyArray<string> | undefined>(undefined);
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
  /** Shows the *Row density* switch beside the *Columns* control. */
  public readonly showDensity = input(false, { transform: booleanAttribute });

  /** Every column, with what the *Columns* control needs of it. Read from the definitions, before the table exists. */
  private readonly known = computed(() => this.columns().flatMap((column) => describe(column)));
  private readonly defaultHidden = computed(() =>
    this.known()
      .filter((column) => column.defaultHidden)
      .map((column) => column.id),
  );

  /** Hidden column ids in force: known, hideable, and never all of them. */
  protected readonly hidden = computed<ReadonlyArray<string>>(() => {
    const known = this.known();
    const wanted = this.columnVisibility() ?? this.defaultHidden();
    const hidden = known.filter((column) => column.hideable && wanted.includes(column.id)).map((column) => column.id);

    return hidden.length >= known.length ? [] : hidden;
  });

  protected readonly table = injectTable<TableFeatureSet, TData>(() => {
    const rowId = this.rowId();

    const options = {
      features: TABLE_FEATURES,
      columns: [...this.columns()],
      data: [...this.data()],
      manualSorting: this.manualSorting(),
      state: {
        columnVisibility: Object.fromEntries(this.hidden().map((id) => [id, false])),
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
  protected readonly tableClasses = tableClasses;
  protected readonly headerCellClasses = computed<PinnedClasses>(() => {
    const density = this.density();
    const header = this.stickyHeader();
    const column = this.stickyFirstColumn();

    return {
      first: headerCellVariants({ density, pin: headerPin(header, column) }),
      rest: headerCellVariants({ density, pin: header ? 'header' : 'none' }),
    };
  });
  protected readonly densitySwitchClasses = computed(() => densitySwitchVariants({ shown: this.showDensity() }));
  protected readonly cellClasses = computed<PinnedClasses>(() => {
    const density = this.density();

    return {
      first: cellVariants({ density, pin: this.stickyFirstColumn() ? 'column' : 'none' }),
      rest: cellVariants({ density, pin: 'none' }),
    };
  });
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
  protected readonly columnCount = computed(() => Math.max(this.known().length - this.hidden().length, 1));
  /**
   * Every row of the grid, the header's included, for `aria-rowcount`. -1 while more rows can still be fetched,
   * since the total is not known.
   */
  protected readonly rowCount = computed(() => {
    const header = this.table.getHeaderGroups().length;
    const body = this.body();

    if (this.hasMore()) {
      return UNKNOWN_ROWS;
    }

    if (body === TableBody.Rows) {
      return header + this.table.getRowModel().rows.length;
    }

    return header + (body === TableBody.Loading ? this.skeletonRows.length : 1);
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

  protected headerClass(first: boolean): string {
    const classes = this.headerCellClasses();

    return first ? classes.first : classes.rest;
  }

  protected cellClass(first: boolean): string {
    const classes = this.cellClasses();

    return first ? classes.first : classes.rest;
  }
  protected readonly captionClasses = computed(() => captionVariants({ hidden: this.hideCaption() }));

  readonly #translate = injectTranslate();

  protected readonly toggles = computed<ReadonlyArray<ColumnToggle>>(() => {
    const translate = this.#translate();
    const hidden = this.hidden();
    const lastShown = this.known().length - hidden.length === 1;

    return this.known()
      .filter((column) => column.hideable)
      .map((column) => {
        const visible = !hidden.includes(column.id);

        return {
          id: column.id,
          label: column.translated ? translate(column.label) : column.label,
          visible,
          locked: visible && lastShown,
        };
      });
  });
  protected readonly isDefault = computed(() => sameIds(this.hidden(), this.defaultHidden()));

  /** Whether the column's menu offers *Hide column*: it can be hidden, and it is not the last one shown. */
  protected canHide(id: string): boolean {
    return this.toggles().some((toggle) => toggle.id === id && !toggle.locked);
  }

  protected setVisible({ id, visible }: ColumnChoice): void {
    const hidden = this.hidden().filter((hiddenId) => hiddenId !== id);
    const next = visible ? hidden : [...hidden, id];

    if (next.length < this.known().length) {
      this.columnVisibility.set(next);
    }
  }

  protected resetColumns(): void {
    this.columnVisibility.set(undefined);
  }
}
