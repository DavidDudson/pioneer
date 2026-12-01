import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { cva } from 'class-variance-authority';

import { elevationVariants } from '../../tokens';

const tipClasses = cva(
  `z-overlay max-w-prose border px-xs py-2xs text-caption wrap-break-word text-fg-default ${elevationVariants.overlay}`,
)();

/** The bubble `frFullTextTip` opens: the full text of what was cut off, in a `role="tooltip"`. */
@Component({
  selector: 'fr-full-text-tip',
  templateUrl: './full-text-tip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'tooltip', '[id]': 'id()', '[class]': 'classes' },
})
export class FullTextTipPanel {
  public readonly text = input.required<string>();
  public readonly id = input.required<string>();
  protected readonly classes = tipClasses;
}
