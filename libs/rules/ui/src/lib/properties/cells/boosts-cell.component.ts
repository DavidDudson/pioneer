import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { AttributeBoost } from '@pioneer/rules/sdk';

import { AttributeBoosts } from '../../picker-cells/attribute-boosts/attribute-boosts.component';

/**
 * The attribute boosts an entry gives, one badge per boost.
 *
 * ```html
 * <pio-boosts-cell [value]="ancestry.boosts" />
 * ```
 */
@Component({
  selector: 'pio-boosts-cell',
  imports: [AttributeBoosts],
  templateUrl: './boosts-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoostsCell {
  public readonly value = input.required<ReadonlyArray<AttributeBoost>>();
}
