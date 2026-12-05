import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import type { OrderedLines } from '../message-line';
import { MessageChipsCell } from './message-chips-cell.component';

/**
 * Chips named by message lines, which the column orders by a number of its own.
 *
 * ```html
 * <pio-ordered-lines-cell [value]="{ order: 2, lines: [{ key: 'rules.originPicker.versatile' }] }" />
 * ```
 */
@Component({
  selector: 'pio-ordered-lines-cell',
  imports: [MessageChipsCell],
  templateUrl: './ordered-lines-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderedLinesCell {
  public readonly value = input.required<OrderedLines>();
}
