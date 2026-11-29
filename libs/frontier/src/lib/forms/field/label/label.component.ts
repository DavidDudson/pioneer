import { booleanAttribute, ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { cva } from 'class-variance-authority';

import { textVariants } from '../../../text/text.variants';
import { FieldContext } from '../field-context';

const markVariants = cva('ms-3xs text-danger-fg');

/** The glyph after a required field's label; screen readers get `aria-required` on the control instead. */
const REQUIRED_MARK = '*';

const labelVariants = cva(textVariants({ variant: 'label' }), {
  variants: { hidden: { true: 'sr-only', false: '' } },
});

/** The field's label; points at the field's control. `visuallyHidden` keeps it for screen readers only. */
@Component({
  selector: 'fr-label',
  templateUrl: './label.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class Label {
  public readonly visuallyHidden = input(false, { transform: booleanAttribute });

  protected readonly field = inject(FieldContext);
  protected readonly requiredMark = REQUIRED_MARK;
  protected readonly markClasses = markVariants();
  protected readonly classes = computed(() => labelVariants({ hidden: this.visuallyHidden() }));
}
