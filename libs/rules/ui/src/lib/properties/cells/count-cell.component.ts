import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { CountMeter } from '../../picker-cells/count-meter/count-meter.component';
import type { Count } from '../message-line';

/**
 * A count out of a total as a segmented meter: slots used, hands taken.
 *
 * ```html
 * <pio-count-cell [value]="{ used: 2, max: 4, label: 'Slots used' }" />
 * ```
 */
@Component({
  selector: 'pio-count-cell',
  imports: [CountMeter],
  templateUrl: './count-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountCell {
  public readonly value = input.required<Count>();
}
