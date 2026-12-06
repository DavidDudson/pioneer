import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import type { FilterCondition, FilterField, FilterSearch } from '@pioneer/frontier';
import { FilterBar } from '@pioneer/frontier/data';

import type { ContentBrowserState } from '../browser-state';

/**
 * The filters over a list: the filter bar, whose chips are the state's conditions. The server filters and counts, so
 * the bar's fields come with the values it has counted, and the bar asks for more of them, or for those matching
 * what was typed, through `fieldSearched` and `fieldMoreRequested`.
 */
@Component({
  selector: 'pio-browser-filters',
  imports: [FilterBar],
  templateUrl: './browser-filters.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrowserFilters {
  public readonly state = model.required<ContentBrowserState>();
  /** What the filter bar offers: a field per facet of the list, with the values counted so far. */
  public readonly fields = input.required<ReadonlyArray<FilterField>>();
  /** A person typed in the option search of a long field. */
  public readonly fieldSearched = output<FilterSearch>();
  /** A long field was scrolled near its end: the id of the field. */
  public readonly fieldMoreRequested = output<string>();

  protected filtered(filters: ReadonlyArray<FilterCondition>): void {
    this.state.update((state) => ({ ...state, filters }));
  }
}
