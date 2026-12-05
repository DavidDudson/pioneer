import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Disclosure, Text } from '@pioneer/frontier';

import { CompanionBreakdown } from './companion-breakdown.component';
import type { CompanionCardLine } from './companion-card';

/** One of a companion's numbers, as worded; it opens in place onto the lines behind it when it has any. */
@Component({
  selector: 'pio-companion-number',
  imports: [CompanionBreakdown, Disclosure, Text],
  templateUrl: './companion-number.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanionNumber {
  public readonly value = input.required<string | number>();
  public readonly lines = input<ReadonlyArray<CompanionCardLine> | undefined>([]);
}
