import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cva } from 'class-variance-authority';

import { BadgeTone } from '../badge/badge.component';

/**
 * A square stood on its corner, with a border and a tinted surface in the tone's colours: the same pairs as a subtle
 * `fr-badge`, so contrast is already checked. The frame turns 45 degrees and the content turns back, so the text stays
 * level.
 */
const diamondFrame = cva(
  'inline-flex size-lg shrink-0 turn-diamond items-center justify-center border font-mono text-caption font-medium',
  {
    variants: {
      tone: {
        neutral: 'border-line-default bg-surface-sunken text-fg-default',
        accent: 'border-accent-line bg-accent-subtle text-accent-fg',
        danger: 'border-danger-line bg-danger-subtle text-danger-fg',
        success: 'border-success-line bg-success-subtle text-success-fg',
        warning: 'border-warning-line bg-warning-subtle text-warning-fg',
        info: 'border-info-line bg-info-subtle text-info-fg',
      } satisfies Record<BadgeTone, string>,
    },
  },
);

const diamondContent = cva('turn-diamond-back');

/**
 * A short monospace mark, such as a rank letter, in a diamond coloured by `tone`. The content is projected.
 *
 * ```html
 * <fr-diamond tone="success">E</fr-diamond>
 * ```
 */
@Component({
  selector: 'fr-diamond',
  templateUrl: './diamond.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class Diamond {
  public readonly tone = input<BadgeTone>(BadgeTone.Neutral);

  protected readonly frame = computed(() => diamondFrame({ tone: this.tone() }));
  protected readonly content = diamondContent();
}
