import { booleanAttribute, computed, DestroyRef, Directive, inject, input, output } from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';

import { Field } from '../forms/field/field.component';

/**
 * Inputs, outputs and field wiring shared by every plain control. A plain
 * control is just the value widget: no label, hint or error of its own.
 * Inside `fr-field` it takes the field's id, description and invalid state;
 * on its own (e.g. inline editing) give it an `ariaLabel`.
 *
 * It takes the signal-forms contract inputs (`errors`, `touched`, `required`, `disabled`) so `[formField]` binds
 * straight to it, and tells the field its first validation message and whether it is required.
 */
@Directive()
export abstract class Control {
  public readonly disabled = input(false, { transform: booleanAttribute });
  public readonly invalid = input(false, { transform: booleanAttribute });
  public readonly required = input(false, { transform: booleanAttribute });
  /** Bound by signal forms through `[formField]`. */
  public readonly errors = input<ReadonlyArray<ValidationError.WithOptionalFieldTree>>([]);
  public readonly touched = input(false, { transform: booleanAttribute });
  public readonly ariaLabel = input<string | undefined>(undefined);
  /** Enter, or a pick from a list: save now. */
  public readonly committed = output();
  /** Escape: drop the change. */
  public readonly cancelled = output();

  readonly #field = inject(Field, { optional: true }) ?? undefined;
  /** The first validation message; it shows once the control is touched. */
  public readonly problem = computed(() => (this.touched() ? this.errors()[0]?.message : undefined));
  protected readonly id = computed(() => this.#field?.controlId);
  /** The field label's id, for controls a `<label for>` cannot name (a group of buttons). */
  protected readonly labelledBy = computed(() => this.#field?.labelId);
  protected readonly describedBy = computed(() => this.#field?.describedBy());
  protected readonly ariaInvalid = computed(() => this.invalid() || (this.#field?.isInvalid() ?? false));
  protected readonly ariaRequired = computed(() => this.required() || (this.#field?.isRequired() ?? false));

  public constructor() {
    if (this.#field !== undefined) {
      inject(DestroyRef).onDestroy(this.#field.registerControl(this));
    }
  }
}
