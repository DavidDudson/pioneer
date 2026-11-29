import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  Button,
  ButtonVariant,
  EmptyState,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
  List,
  ListItem,
  Stack,
} from '@pioneer/frontier';
import { Table, TableDensity } from '@pioneer/frontier/data';
import type { TableColumn, TableViewSort } from '@pioneer/frontier/data';
import { PackageSearch } from 'lucide';

import type { BrowseRow } from '../browse-row';
import type { ContentBrowserList } from '../browser-list';
import type { ContentEntryRef } from '../browser-state';
import { LegacyBadge } from '../legacy-badge/legacy-badge.component';

const RowsMessage = {
  Caption: 'contentBrowser.list.caption',
  More: 'contentBrowser.list.more',
  EmptyTitle: 'contentBrowser.list.emptyTitle',
  EmptyDescription: 'contentBrowser.list.emptyDescription',
  SearchEmptyDescription: 'contentBrowser.list.searchEmptyDescription',
} as const;

const rowId = (row: BrowseRow): string => row.id;

/**
 * The entries a list holds: a table with sorting and column choice where there is room, a compact list of names that
 * pick the entry in place where there is not. Either way the count, the empty note and "Show more" are the same.
 */
@Component({
  selector: 'pio-browser-rows',
  imports: [
    Button,
    EmptyState,
    EmptyStateMedia,
    EmptyStateHeader,
    EmptyStateTitle,
    EmptyStateDescription,
    LegacyBadge,
    List,
    ListItem,
    Stack,
    Table,
    TranslocoPipe,
  ],
  templateUrl: './browser-rows.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrowserRows {
  public readonly list = input.required<ContentBrowserList>();
  public readonly columns = input.required<ReadonlyArray<TableColumn<BrowseRow>>>();
  /** A table with its columns chosen in the toolbar, rather than the compact list. */
  public readonly table = input.required<boolean>();
  public readonly sorting = model<ReadonlyArray<TableViewSort>>([]);
  /** The shown column ids, in order; `undefined` is the table's default. */
  public readonly visible = model<ReadonlyArray<string> | undefined>(undefined);
  /** The table's row spacing, which only the page tier has. */
  public readonly density = model<TableDensity>(TableDensity.Comfortable);
  /** More of the entries were asked for. */
  public readonly more = output();
  /** A name in the compact list was pressed. */
  public readonly picked = output<ContentEntryRef>();

  protected readonly Message = RowsMessage;
  protected readonly Variant = ButtonVariant;
  protected readonly emptyIcon = PackageSearch;
  protected readonly rowId = rowId;
  protected readonly hasMore = computed(() => this.list().rows.length < this.list().total);
}
