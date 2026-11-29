import type { Signal } from '@angular/core';

/** What a control tells the field it sits in. */
export interface FieldControl {
  /** The first validation message, once the control is touched. */
  readonly errorMessage: Signal<string | undefined>;
  readonly required: Signal<boolean>;
}

/**
 * What a control and its label take from the field around them. `Field` provides it, and so does `fr-inline-field`
 * for the editor it hosts, so a control wires itself the same way in either.
 */
export abstract class FieldContext {
  public abstract readonly controlId: string;
  public abstract readonly labelId: string;
  public abstract readonly describedBy: Signal<string | undefined>;
  public abstract readonly isInvalid: Signal<boolean>;
  public abstract readonly isRequired: Signal<boolean>;
  /** The label as plain text, for a control that names its own parts after it (a stepper, a clear button). */
  public abstract readonly labelText: Signal<string | undefined>;
  /** Called by a control; returns the unregister function. */
  public abstract readonly registerControl: (control: FieldControl) => () => void;
}
