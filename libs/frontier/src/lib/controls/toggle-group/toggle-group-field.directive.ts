import { Directive } from '@angular/core';

import { FieldContext } from '../../forms/field/field-context';

/**
 * Hides an enclosing `fr-field` from the toggle buttons: the group takes the field's label, and each toggle
 * button would otherwise claim the field's control id. It sits on the group element, so
 * `fr-toggle-group` itself still sees the field.
 */
@Directive({
  selector: '[frToggleGroupField]',
  providers: [{ provide: FieldContext, useValue: undefined }],
})
export class ToggleGroupField {}
