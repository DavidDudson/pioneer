import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button, ButtonVariant, HoverCard, HoverCardContent, Size, Text } from '@pioneer/frontier';

import { CompanionBreakdown } from './companion-breakdown.component';
import type { CompanionCardLine } from './companion-card';

/** A modifier that asks to be rolled; hovering or focusing it opens the lines behind it when it has any. */
@Component({
  selector: 'pio-companion-roll',
  imports: [Button, CompanionBreakdown, HoverCard, HoverCardContent, Text],
  templateUrl: './companion-roll.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanionRoll {
  /** The modifier as worded: "+10". */
  public readonly text = input.required<string>();
  public readonly label = input.required<string>();
  public readonly lines = input<ReadonlyArray<CompanionCardLine>>([]);
  public readonly disabled = input(false);
  public readonly pressed = output();

  protected readonly cueVariant = ButtonVariant.Cue;
  protected readonly small = Size.Sm;
}
