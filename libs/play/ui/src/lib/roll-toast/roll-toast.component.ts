import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Toast, ToastEmphasis } from '@pioneer/frontier';

import type { Natural } from '../roll-stage/roll-presentation';

const EMPHASIS: Readonly<Record<Natural, ToastEmphasis>> = { high: ToastEmphasis.Celebrate, low: ToastEmphasis.Alarm };

/**
 * The roll result toast (ADR-0074): a small panel at the bottom centre that announces a roll politely. A natural 20 or
 * natural 1 pops it in with a gold or red edge.
 *
 * ```html
 * <pio-roll-toast [open]="result() !== undefined" [natural]="natural()">...</pio-roll-toast>
 * ```
 */
@Component({
  selector: 'pio-roll-toast',
  imports: [Toast],
  templateUrl: './roll-toast.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class RollToast {
  /** Whether the toast shows; closed leaves only the empty status region. */
  public readonly open = input(false);
  /** The natural die the roll earned; unset for a plain edge. */
  public readonly natural = input<Natural | undefined>(undefined);

  /** The pointer or focus came onto the toast (`true`) or left it (`false`), so the page can keep it up meanwhile. */
  public readonly held = output<boolean>();

  protected readonly emphasis = computed((): ToastEmphasis => {
    const natural = this.natural();

    return natural === undefined ? ToastEmphasis.None : EMPHASIS[natural];
  });
}
