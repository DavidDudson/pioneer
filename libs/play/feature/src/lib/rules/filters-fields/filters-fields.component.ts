import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Field, FieldError, FieldHint, Label, Stack, TextArea, TextInput } from '@pioneer/frontier';
import type { FilterState } from '@pioneer/rules/sdk';
import { FacetBar, facetLink } from '@pioneer/rules/ui';

import { FiltersStatus } from '../filters-check';
import type { FiltersCheck } from '../filters-check';
import { CheckStatus } from '../rules-check';
import type { JsonProblem } from '../rules-check';

const ENTRY_ROWS = 16;

/**
 * The filters tool's inputs: the real filter bar over the entries, whose chips are the link text beside it, and the
 * entries as a JSON array.
 */
@Component({
  selector: 'pio-filters-fields',
  imports: [FacetBar, Field, FieldError, FieldHint, Label, Stack, TextArea, TextInput, TranslocoPipe],
  templateUrl: './filters-fields.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FiltersFields {
  protected readonly CheckStatus = CheckStatus;
  protected readonly entryRows = ENTRY_ROWS;
  public readonly check = input.required<FiltersCheck>();
  public readonly entries = model.required<string>();
  /** The filters as link text, which the bar writes and reads. */
  public readonly query = model.required<string>();

  protected readonly entriesProblem = computed((): JsonProblem | undefined => {
    const result = this.check();

    return result.status === FiltersStatus.Problems ? result.entries : undefined;
  });

  /** The bar's counts and the state the link text means; none while the entries do not read. */
  protected readonly bar = computed(() => {
    const result = this.check();

    return result.status === FiltersStatus.Valid
      ? { counts: result.counts, state: facetLink(result.facets).fromText(this.query().trim()), facets: result.facets }
      : undefined;
  });

  protected setState(state: FilterState): void {
    const facets = this.bar()?.facets;

    if (facets !== undefined) {
      this.query.set(facetLink(facets).toText(state));
    }
  }
}
