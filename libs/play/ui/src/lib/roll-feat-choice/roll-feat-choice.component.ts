import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Size, Stack, Text, ToggleButton } from '@pioneer/frontier';

import type { RollToggleChange, RollToggleView } from '../roll-toggles/roll-toggles.component';

/**
 * The feats a roll can be made with, one toggle each under a heading: the spellshapes a cast applies, or the finisher
 * a Strike is made as. Nothing is shown without options. The caller words the heading and the toggles, and decides
 * whether choosing one lets go of another.
 *
 * ```html
 * <pio-roll-feat-choice [heading]="'Spellshapes'" [options]="feats()" (chosen)="apply($event)" />
 * ```
 */
@Component({
  selector: 'pio-roll-feat-choice',
  imports: [Stack, Text, ToggleButton],
  templateUrl: './roll-feat-choice.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RollFeatChoice {
  /** Already translated. */
  public readonly heading = input.required<string>();
  public readonly options = input<ReadonlyArray<RollToggleView>>([]);
  public readonly chosen = output<RollToggleChange>();

  protected readonly small = Size.Sm;
}
