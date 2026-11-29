import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Badge, BadgeTone } from '@pioneer/frontier';

import type { Ranked } from '../message-line';

/**
 * One value of a closed, ordered set (a proficiency rank, a language's rarity) as a neutral tag named by its message
 * key.
 *
 * ```html
 * <pio-ranked-label-cell [value]="{ key: 'rules.proficiency.trained', order: 1 }" />
 * ```
 */
@Component({
  selector: 'pio-ranked-label-cell',
  imports: [Badge, TranslocoPipe],
  templateUrl: './ranked-label-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RankedLabelCell {
  /** The label and where it sits in its set. */
  public readonly value = input.required<Ranked>();

  protected readonly tone = BadgeTone.Neutral;
}
