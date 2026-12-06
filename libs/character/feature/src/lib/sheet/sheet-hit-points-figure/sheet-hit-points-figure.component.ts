import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Button, Stack, Text } from '@pioneer/frontier';

import { stateMessageOf } from '../sheet-hit-points/hit-points-view';
import type { HitPointsView } from '../sheet-hit-points/hit-points-view';

/**
 * The Hit Points figure of the sheet's character block: the current number large, the total after it, temporary Hit
 * Points when there are any, and a word for how hurt the character is as flavour. It holds no controls: pressing it
 * asks the block to open the Hit Points modal.
 */
@Component({
  selector: 'pio-sheet-hit-points-figure',
  imports: [Button, Stack, Text, TranslocoPipe],
  templateUrl: './sheet-hit-points-figure.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetHitPointsFigure {
  public readonly hp = input.required<HitPointsView>();
  /** Emits when the figure is pressed. */
  public readonly opened = output();
  /** The word for how hurt the character is, as a message key; none while above half. */
  protected readonly state = computed(() => stateMessageOf(this.hp()));
}
