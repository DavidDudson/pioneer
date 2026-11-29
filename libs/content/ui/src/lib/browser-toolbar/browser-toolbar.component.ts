import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TableToolbar, Text, ToolbarFilters, ToolbarView } from '@pioneer/frontier';
import type { FilterField, SelectOption } from '@pioneer/frontier';
import { ViewOptions } from '@pioneer/frontier/data';
import type { TableColumn } from '@pioneer/frontier/data';
import type { ContentKind, FilterState } from '@pioneer/rules/sdk';

import type { BrowseRow } from '../browse-row';
import { BrowserFilters } from '../browser-filters/browser-filters.component';
import type { ContentBrowserList } from '../browser-list';
import { BrowserSearch } from '../browser-search/browser-search.component';
import type { ContentBrowserState } from '../browser-state';

const ToolbarMessage = {
  Count: 'contentBrowser.list.count',
  Label: 'contentBrowser.search.label',
} as const;

/** The strip above the browser's list: search, filters and the entry count. */
@Component({
  selector: 'pio-browser-toolbar',
  imports: [BrowserFilters, BrowserSearch, TableToolbar, Text, ToolbarFilters, ToolbarView, TranslocoPipe, ViewOptions],
  templateUrl: './browser-toolbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrowserToolbar {
  public readonly state = model.required<ContentBrowserState>();
  public readonly kindOptions = input.required<ReadonlyArray<SelectOption<ContentKind>>>();
  public readonly fields = input.required<ReadonlyArray<FilterField>>();
  public readonly facetState = input.required<FilterState>();
  public readonly facets = input.required<boolean>();
  /** The loaded list, or `undefined` while there is none to filter or count. */
  public readonly list = input.required<ContentBrowserList | undefined>();
  public readonly columns = input.required<ReadonlyArray<TableColumn<BrowseRow>>>();
  /** The list is a table, whose columns the toolbar chooses. */
  public readonly viewOptions = input.required<boolean>();
  /** The shown column ids, in order; `undefined` is the table's default. */
  public readonly visible = model<ReadonlyArray<string> | undefined>(undefined);
  public readonly facetChange = output<FilterState>();

  protected readonly Message = ToolbarMessage;
}
