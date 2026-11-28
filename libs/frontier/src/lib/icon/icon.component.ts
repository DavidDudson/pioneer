import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
/* oxlint-disable eslint/no-restricted-imports -- the one renderer of icon data */
import { LucideDynamicIcon } from '@lucide/angular';
import type { LucideIconData } from '@lucide/angular';
/* oxlint-enable eslint/no-restricted-imports */
import { cva } from 'class-variance-authority';

import { Size, toneVariants } from '../tokens';
import type { Tone } from '../tokens';
import type { IconGlyph } from './icon-glyph';

/** Every icon draws 1px lines at every size. Not configurable. */
const STROKE_WIDTH = 1;

const iconVariants = cva('inline-block shrink-0', {
  variants: {
    size: { sm: 'size-sm', md: 'size-md', lg: 'size-lg' } satisfies Record<Size, string>,
    tone: { inherit: '', ...toneVariants } satisfies Record<Tone | 'inherit', string>,
  },
});

/** An icon that fills its container instead of taking a size token. */
const fittedVariants = cva('block size-full', {
  variants: { tone: { inherit: '', ...toneVariants } satisfies Record<Tone | 'inherit', string> },
});

/**
 * A Lucide icon (`import { Check } from 'lucide'`), and the
 * only owner of `<svg>`. Decorative (`aria-hidden`) unless given a label.
 * Lines are 1px at every size; colour follows the text unless a tone is set. `fitted` drops the size token and
 * fills the container, for a shape drawn to the 24 unit grid that must scale with what it surrounds (a ring).
 */
@Component({
  selector: 'fr-icon',
  imports: [LucideDynamicIcon],
  templateUrl: './icon.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class Icon {
  public readonly icon = input.required<IconGlyph>();
  public readonly size = input<Size>(Size.Sm);
  public readonly tone = input<Tone | undefined>(undefined);
  public readonly label = input<string | undefined>(undefined);
  public readonly fitted = input(false, { transform: booleanAttribute });

  protected readonly strokeWidth = STROKE_WIDTH;
  /** The renderer takes an icon object; Lucide's own data is only the shapes. */
  protected readonly drawn = computed<LucideIconData>(() => ({ name: 'icon', node: this.icon() }));
  protected readonly classes = computed(() => {
    const tone = this.tone() ?? 'inherit';

    return this.fitted() ? fittedVariants({ tone }) : iconVariants({ size: this.size(), tone });
  });
}
