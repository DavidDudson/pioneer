import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Badge, BadgeTone } from '@pioneer/frontier';

/**
 * The values a facet gives an entry, each as a neutral tag named by its message key.
 *
 * ```html
 * <pio-facet-labels-cell [value]="['rules.facet.featCategory.class']" />
 * ```
 */
@Component({
  selector: 'pio-facet-labels-cell',
  imports: [Badge, TranslocoPipe],
  templateUrl: './facet-labels-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FacetLabelsCell {
  /** Message keys, one per value. */
  public readonly value = input.required<ReadonlyArray<string>>();

  protected readonly tone = BadgeTone.Neutral;
}
