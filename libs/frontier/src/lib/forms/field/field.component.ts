import { booleanAttribute, ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import type { ValueOf } from '@pioneer/shared/kernel';
import { cva } from 'class-variance-authority';

import { uniqueId } from '../../ids';
import { FieldContext } from './field-context';
import type { FieldControl } from './field-context';

const rowVariants = cva('flex', {
  variants: { horizontal: { true: 'flex-row items-start gap-sm', false: 'flex-col gap-2xs' } },
});

const labelVariants = cva('', { variants: { horizontal: { true: 'shrink-0 pt-2xs', false: 'contents' } } });

const bodyVariants = cva('', {
  variants: { horizontal: { true: 'flex min-w-none flex-1 flex-col gap-2xs', false: 'contents' } },
});

/** Where the label sits: above the control, or beside it. */
export const FieldOrientation = { Vertical: 'vertical', Horizontal: 'horizontal' } as const;

export type FieldOrientation = ValueOf<typeof FieldOrientation>;

/**
 * Root of a labelled control, built from parts:
 *
 * ```html
 * <fr-field>
 *   <fr-label>Name</fr-label>
 *   <fr-text-input [formField]="form.name" />
 *   <fr-field-hint>As it appears on the sheet.</fr-field-hint>
 *   <fr-field-error />
 * </fr-field>
 * ```
 *
 * Parts and the control find the field through DI: the label points at the
 * control, the control is described by the hint/error that are present and
 * marked invalid and required with the field. The control registers itself, so the
 * field knows its validation errors: an empty `fr-field-error` shows the first one.
 * `orientation` puts the label beside the control instead of above it.
 */
@Component({
  selector: 'fr-field',
  templateUrl: './field.component.html',
  providers: [{ provide: FieldContext, useFactory: (): FieldContext => inject(Field) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Field extends FieldContext {
  public readonly invalid = input(false, { transform: booleanAttribute });
  public readonly required = input(false, { transform: booleanAttribute });
  public readonly orientation = input<FieldOrientation>(FieldOrientation.Vertical);

  readonly #id = uniqueId('fr-field');
  public readonly controlId = `${this.#id}-control`;
  public readonly labelId = `${this.#id}-label`;
  public readonly hintId = `${this.#id}-hint`;
  public readonly errorId = `${this.#id}-error`;

  readonly #hints = signal(0);
  readonly #errors = signal(0);
  readonly #errorTexts = signal(0);
  readonly #controls = signal<ReadonlyArray<FieldControl>>([]);

  /** A field's label is a part, so there is no text of its own to hand on. */
  public readonly labelText = computed<string | undefined>(() => undefined);

  public readonly describedBy = computed(() => {
    const ids = [this.#errors() > 0 ? this.errorId : '', this.#hints() > 0 ? this.hintId : ''].filter(Boolean);

    return ids.length === 0 ? undefined : ids.join(' ');
  });

  public readonly errorMessage = computed(() =>
    this.#controls()
      .map((control) => control.errorMessage())
      .find((message) => message !== undefined),
  );
  /** Marked invalid, a control has a message to show, or an `fr-field-error` carries text of its own. */
  public readonly isInvalid = computed(
    () => this.invalid() || this.errorMessage() !== undefined || this.#errorTexts() > 0,
  );
  /** Signal forms bind `required` from the schema onto the control, not the field. */
  public readonly isRequired = computed(
    () => this.required() || this.#controls().some((control) => control.required()),
  );
  public readonly horizontal = computed(() => this.orientation() === FieldOrientation.Horizontal);
  protected readonly rowClasses = computed(() => rowVariants({ horizontal: this.horizontal() }));
  protected readonly labelClasses = computed(() => labelVariants({ horizontal: this.horizontal() }));
  protected readonly bodyClasses = computed(() => bodyVariants({ horizontal: this.horizontal() }));

  /** Called by `fr-field-hint` / `fr-field-error`; returns the unregister function. */
  public register(part: 'hint' | 'error'): () => void {
    const count = part === 'hint' ? this.#hints : this.#errors;
    count.update((value) => value + 1);

    return (): void => {
      count.update((value) => value - 1);
    };
  }

  /** Called by an `fr-field-error` while it has text of its own, which marks the field invalid. */
  public registerErrorText(): () => void {
    this.#errorTexts.update((value) => value + 1);

    return (): void => {
      this.#errorTexts.update((value) => value - 1);
    };
  }

  /** Called by a control; returns the unregister function. */
  public readonly registerControl = (control: FieldControl): (() => void) => {
    this.#controls.update((controls) => [...controls, control]);

    return (): void => {
      this.#controls.update((controls) => controls.filter((other) => other !== control));
    };
  };
}
