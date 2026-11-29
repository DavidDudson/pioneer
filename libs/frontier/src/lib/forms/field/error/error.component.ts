import {
  afterEveryRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import type { ElementRef } from '@angular/core';
import { cva } from 'class-variance-authority';

import { Alert } from '../../../feedback/alert/alert.component';
import { Field } from '../field.component';

const slotVariants = cva('contents');

/** The alert stays mounted while it has nothing to say, so a screen reader hears the text arrive. */
const wrapperVariants = cva('', { variants: { shown: { true: 'block', false: 'sr-only' } } });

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
  protected readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  readonly #hasContent = signal(false);
  protected readonly slotClasses = slotVariants();
  protected readonly shown = computed(() => this.field.errorMessage() !== undefined || this.#hasContent());
  protected readonly wrapperClasses = computed(() => wrapperVariants({ shown: this.shown() }));

  public constructor() {
    afterEveryRender(() => {
      const host = this.content().nativeElement;
      this.#hasContent.set(host.textContent.trim() !== '' || host.childElementCount > 0);
    });
    effect((onCleanup) => {
      if (this.shown()) {
        onCleanup(this.field.register('error'));
      }
    });
    effect((onCleanup) => {
      if (this.#hasContent()) {
        onCleanup(this.field.registerErrorText());
      }
    });
  }
}
