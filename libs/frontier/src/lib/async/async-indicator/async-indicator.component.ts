import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { cva, cx } from 'class-variance-authority';
import { Check } from 'lucide';

import { Icon } from '../../icon/icon.component';
import { popMotion } from '../../tokens';
import { AsyncStatus } from '../async-action';

const indicatorVariants = cva('inline-flex shrink-0 items-center gap-2xs', {
  variants: {
    status: { idle: '', pending: '', success: 'text-success-fg', error: 'text-danger-fg' },
  },
});

/** The tick sits in a box of its own: `fr-icon`'s host has none to animate. */
const tickClasses = cx('inline-flex', popMotion);

const labelVariants = cva('', {
  variants: { visible: { true: 'text-caption', false: 'sr-only' } },
});

/**
 * What an async action is doing, in place: its label while pending (screen readers only unless `showLabel`), a tick
 * on success, nothing at rest. A control that shows its state on its own border sets `announceOnly`. Errors are shown by the owner as a
 * `fr-alert`, next to the thing that failed.
 */
@Component({
  selector: 'fr-async-indicator',
  imports: [Icon, TranslocoPipe],
  templateUrl: './async-indicator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class AsyncIndicator {
  public readonly status = input.required<AsyncStatus>();
  /** Defaults to a generic "Working" / "Done" in the viewer's locale. */
  public readonly pendingLabel = input<string | undefined>(undefined);
  public readonly successLabel = input<string | undefined>(undefined);
  /** Show the success label as text (e.g. "Saved" beside the tick); otherwise it is for screen readers only. */
  public readonly showLabel = input(false, { transform: booleanAttribute });

  /** Announce the state to screen readers only: no visible label and no tick. The owner shows it some other way. */
  public readonly announceOnly = input(false, { transform: booleanAttribute });

  protected readonly Status = AsyncStatus;
  protected readonly TickIcon = Check;
  protected readonly tickClasses = tickClasses;
  protected readonly classes = computed(() => indicatorVariants({ status: this.status() }));
  protected readonly labelClasses = computed(() =>
    labelVariants({ visible: this.showLabel() && !this.announceOnly() }),
  );
}
