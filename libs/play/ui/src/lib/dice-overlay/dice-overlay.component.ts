import type { ElementRef } from '@angular/core';
import { ChangeDetectionStrategy, Component, computed, input, viewChild } from '@angular/core';
import { ScreenOverlay } from '@pioneer/frontier';

import { NaturalBurst } from '../natural-burst/natural-burst.component';
import type { Natural } from '../roll-stage/roll-presentation';

/**
 * The layer the dice tumble across (ADR-0074): a transparent, click-through canvas over the whole viewport, with a
 * burst over it when a natural 20 or natural 1 settles. `surface` is the element the dice library draws into.
 *
 * ```html
 * <pio-dice-overlay [burst]="natural" />
 * ```
 */
@Component({
  selector: 'pio-dice-overlay',
  imports: [NaturalBurst, ScreenOverlay],
  templateUrl: './dice-overlay.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class DiceOverlay {
  /** The natural die to flash over the screen as the dice settle; unset for none. */
  public readonly burst = input<Natural | undefined>(undefined);

  protected readonly overlay = viewChild.required(ScreenOverlay);
  /** The full-size element the dice are drawn into; readable once the view has rendered. */
  public readonly surface = computed((): ElementRef<HTMLElement> => this.overlay().surface());
}
