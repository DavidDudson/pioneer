import { afterEveryRender, ChangeDetectionStrategy, Component, effect, inject, signal, viewChild } from '@angular/core';
import type { ElementRef } from '@angular/core';
import { cva } from 'class-variance-authority';

import { Alert } from '../../../feedback/alert/alert.component';
import { Field } from '../field.component';

const slotVariants = cva('contents');

/**
 * The field's problem, inline under the control; the control is described by it while it shows. Give it text, or
 * leave it empty to show the first validation error of the field's controls.
 */
@Component({
  selector: 'fr-field-error',
  imports: [Alert],
  templateUrl: './error.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class FieldError {
  protected readonly field = inject(Field);
  protected readonly slot = viewChild.required<ElementRef<HTMLElement>>('slot');
  readonly #hasText = signal(false);
  protected readonly slotClasses = slotVariants();
  protected readonly shown = this.#hasText.asReadonly();

  public constructor() {
    afterEveryRender(() => {
      this.#hasText.set(this.slot().nativeElement.textContent.trim() !== '');
    });
    effect((onCleanup) => {
      if (this.shown()) {
        onCleanup(this.field.register('error'));
      }
    });
  }
}
