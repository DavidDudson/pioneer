import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import type { Signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { injectTranslate } from '@pioneer/frontier';
import type { FilterCondition, FilterField } from '@pioneer/frontier';
import { FilterBar } from '@pioneer/frontier/data';
import type { FacetCounts, FacetDefinition, FilterState } from '@pioneer/rules/sdk';

import { conditionsToState, stateToConditions } from './facet-bar-conditions';
import { facetBarFields } from './facet-bar-fields';

/**
 * Filters for a list of content, built from its facets (content-model.md, "Filters"): the chip bar over a facet's
 * values (with how many entries each would leave) or a range's bounds. OR within a chip, AND across. `state` is the
 * filter state; each change replaces it.
 */
@Component({
  selector: 'pio-facet-bar',
  imports: [FilterBar],
  templateUrl: './facet-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FacetBar {
  /** Each facet's value counts over the list, as `facetCounts` gives them. */
  public readonly counts = input.required<ReadonlyArray<FacetCounts>>();
  public readonly state = model<FilterState>(new Map());

  readonly #i18n = inject(TranslocoService);
  /** Re-read when the messages load or the language changes, so a label is never a raw key. */
  readonly #messages = injectTranslate();

  readonly #facets: Signal<ReadonlyArray<FacetDefinition>> = computed(() => this.counts().map(({ facet }) => facet));

  protected readonly conditions: Signal<ReadonlyArray<FilterCondition>> = computed(() =>
    stateToConditions(this.state(), this.#facets()),
  );

  protected readonly fields: Signal<ReadonlyArray<FilterField>> = computed(() => {
    this.#messages();

    return facetBarFields(this.counts(), this.conditions(), (key) => this.#i18n.translate(key));
  });

  protected change(conditions: ReadonlyArray<FilterCondition>): void {
    this.state.set(conditionsToState(conditions, this.#facets()));
  }
}
