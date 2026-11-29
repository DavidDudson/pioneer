import { booleanAttribute, computed, DestroyRef, Directive, inject, input, output } from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';

import { FieldContext } from '../forms/field/field-context';

/**
 * Inputs, outputs and field wiring shared by every plain control. A plain
 * control is just the value widget: no label, hint or error of its own.
 * Inside `fr-field` it takes the field's id, description, invalid and required state, and registers itself so the
 * field sees its first error; on its own (e.g. inline editing) give it an `ariaLabel`.
 */
@Directive()
export abstract class Control {
  public readonly disabled = input(false, { transform: booleanAttribute });
  public readonly invalid = input(false, { transform: booleanAttribute });
  public readonly required = input(false, { transform: booleanAttribute });
  public readonly errors = input<ReadonlyArray<ValidationError.WithOptionalFieldTree>>([]);
  public readonly touched = input(false, { transform: booleanAttribute });
  public readonly ariaLabel = input<string | undefined>(undefined);
  /** Enter, or a pick from a list: save now. */
  public readonly committed = output();
  /** Escape: drop the change. */
  public readonly cancelled = output();

  readonly #field = inject(FieldContext, { optional: true }) ?? undefined;
  public readonly errorMessage = computed(() =>
    this.touched() ? this.errors().find((error) => error.message !== undefined)?.message : undefined,
  );
  /** The name for this control: its own `ariaLabel`, else the text of the field's label. */
  protected readonly label = computed(() => this.ariaLabel() ?? this.#field?.labelText());
  protected readonly id = computed(() => this.#field?.controlId);
  /** The field label's id, for controls a `<label for>` cannot name (a group of buttons). */
  protected readonly labelledBy = computed(() => this.#field?.labelId);
  protected readonly describedBy = computed(() => this.#field?.describedBy());
  /** Signal forms bind `invalid` before the user has touched the control; hold it back until the message can show. */
  protected readonly ariaInvalid = computed(
    () => (this.invalid() && (this.touched() || this.errors().length === 0)) || (this.#field?.isInvalid() ?? false),
  );
  protected readonly ariaRequired = computed(() => this.required() || (this.#field?.isRequired() ?? false));

  public constructor() {
    if (this.#field !== undefined) {
      inject(DestroyRef).onDestroy(this.#field.registerControl(this));
    }
  }
}
