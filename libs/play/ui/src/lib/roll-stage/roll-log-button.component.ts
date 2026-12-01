import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Button, ButtonVariant } from '@pioneer/frontier';

import { RollLogLauncher } from './roll-log-launcher';
import { RollPresenter } from './roll-presenter';

/**
 * The roll toast's button to the roll log: it shows only while a log is on the page, opens it and puts the toast away,
 * since the log now holds the roll.
 */
@Component({
  selector: 'pio-roll-log-button',
  imports: [Button, TranslocoPipe],
  templateUrl: './roll-log-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class RollLogButton {
  protected readonly launcher = inject(RollLogLauncher);
  protected readonly variant = ButtonVariant.Secondary;
  readonly #presenter = inject(RollPresenter);

  protected open(): void {
    this.launcher.open();
    this.#presenter.dismiss();
  }
}
