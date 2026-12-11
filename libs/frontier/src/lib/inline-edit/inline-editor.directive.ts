import { Directive, effect, inject, untracked } from '@angular/core';
import { outputToObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { FieldContext } from '../forms/field/field-context';
import { INLINE_EDITABLE } from './inline-editable';
import { InlineField } from './inline-field/inline-field.component';

/**
 * Binds the control it sits on to its `fr-inline-field`'s `InlineEdit`: the control shows the draft, a change goes to
 * `change`, Enter or a pick to `flushSoon`, Escape to `cancel`. It also hands the control the field's context, so the
 * control takes the label's id and the field's description without an `ariaLabel` of its own.
 *
 * ```html
 * <fr-inline-field label="Name" [edit]="name">
 *   <fr-text-input frInlineEditor />
 * </fr-inline-field>
 * ```
 */
@Directive({
  selector: '[frInlineEditor]',
  providers: [{ provide: FieldContext, useExisting: InlineField }],
})
export class InlineEditor {
  public constructor() {
    const field = inject<InlineField<unknown>>(InlineField);
    const editable = inject(INLINE_EDITABLE, { self: true });

    effect(() => {
      const draft = field.edit().draft();

      untracked(() => {
        editable.value.set(draft);
      });
    });

    outputToObservable(editable.value)
      .pipe(takeUntilDestroyed())
      .subscribe((value) => {
        // The write above comes back through here; only a change made in the control is the user's.
        if (!Object.is(value, field.edit().draft())) {
          field.edit().change(value);
        }
      });
    outputToObservable(editable.committed)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        field.edit().flushSoon();
      });
    outputToObservable(editable.cancelled)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        field.edit().cancel();
      });
  }
}
