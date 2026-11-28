import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FlashTone, ScreenFlash } from '@pioneer/frontier';

import type { Natural } from '../roll-stage/roll-presentation';

/** A natural 20 flashes gold; a natural 1 flashes red and shakes. */
const TONES: Readonly<Record<Natural, FlashTone>> = { high: FlashTone.Celebrate, low: FlashTone.Alarm };

/**
 * A flash over the whole viewport when a natural 20 or natural 1 settles: a gold wash and frame for the 20, a red one
 * that also shakes for the 1. It fades on its own and never takes a click, focus or a screen reader's attention.
 *
 * ```html
 * <pio-natural-burst natural="high" />
 * ```
 */
@Component({
  selector: 'pio-natural-burst',
  imports: [ScreenFlash],
  templateUrl: './natural-burst.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class NaturalBurst {
  public readonly natural = input.required<Natural>();

  protected readonly tone = computed((): FlashTone => TONES[this.natural()]);
}
