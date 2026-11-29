import { createComponent, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { TextInput } from '../../controls/text-input/text-input.component';
import { FieldHarness } from '../../testing/field-harness';
import { FieldError } from './error/error.component';
import { Field, FieldOrientation } from './field.component';
import { FieldHint } from './hint/hint.component';
import { Label } from './label/label.component';

function input(harness: FieldHarness): HTMLInputElement {
  const found = harness.root.querySelector('input');

  if (found === null) {
    throw new Error('Expected an input');
  }

  return found;
}

describe(Field, () => {
  it('derives its control, label, hint and error ids from one id unique to the field', () => {
    const first = new FieldHarness().field.instance;
    const second = new FieldHarness().field.instance;
    expect(first.controlId).not.toBe(second.controlId);

    for (const field of [first, second]) {
      const base = field.controlId.replace(/-control$/u, '');
      expect([field.controlId, field.labelId, field.hintId, field.errorId]).toStrictEqual([
        `${base}-control`,
        `${base}-label`,
        `${base}-hint`,
        `${base}-error`,
      ]);
    }
  });

  it('gives its control its id, and its label points at the control', async () => {
    const harness = new FieldHarness();
    harness.add(Label, 'Name');
    harness.add(TextInput);
    await harness.stable();
    const label = harness.root.querySelector('label');
    expect(input(harness).id).toBe(harness.field.instance.controlId);
    expect(label?.htmlFor).toBe(input(harness).id);
    expect(label?.id).toBe(harness.field.instance.labelId);
  });

  it('describes its control with nothing until a hint or error is present', async () => {
    const harness = new FieldHarness();
    harness.add(TextInput);
    await harness.stable();
    expect(harness.field.instance.describedBy()).toBeUndefined();
    expect(input(harness).hasAttribute('aria-describedby')).toBe(false);
  });

  it('describes its control with the error first, then the hint', async () => {
    const harness = new FieldHarness();
    harness.add(TextInput);
    harness.add(FieldHint, 'As it appears on the sheet.');
    harness.add(FieldError, 'Name is required.');
    await harness.stable();
    expect(harness.described(input(harness))).toStrictEqual(['Name is required.', 'As it appears on the sheet.']);
  });

  it('stops describing its control with a part once that part is gone', async () => {
    const harness = new FieldHarness();
    harness.add(TextInput);
    harness.add(FieldHint, 'As it appears on the sheet.');
    const error = harness.add(FieldError, 'Name is required.');
    await harness.stable();
    error.destroy();
    await harness.stable();
    expect(harness.described(input(harness))).toStrictEqual(['As it appears on the sheet.']);
  });

  it('keeps describing its control while any of several hints remains', async () => {
    const harness = new FieldHarness();
    harness.add(TextInput);
    const first = harness.add(FieldHint, 'As it appears on the sheet.');
    harness.add(FieldHint, 'As it appears on the sheet.');
    await harness.stable();
    first.destroy();
    await harness.stable();
    expect(input(harness).getAttribute('aria-describedby')).toBe(harness.field.instance.hintId);
  });

  it('marks its control invalid with the field', async () => {
    const harness = new FieldHarness();
    harness.add(TextInput);
    await harness.stable();
    expect(input(harness).hasAttribute('aria-invalid')).toBe(false);
    harness.field.setInput('invalid', true);
    await harness.stable();
    expect(input(harness).getAttribute('aria-invalid')).toBe('true');
  });

  it('marks its control invalid while a field error carries text of its own', async () => {
    const harness = new FieldHarness();
    harness.add(TextInput);
    const error = harness.add(FieldError, 'Name is taken.');
    await harness.stable();
    expect(harness.field.instance.isInvalid()).toBe(true);
    expect(input(harness).getAttribute('aria-invalid')).toBe('true');
    error.destroy();
    await harness.stable();
    expect(harness.field.instance.isInvalid()).toBe(false);
    expect(input(harness).hasAttribute('aria-invalid')).toBe(false);
  });

  it('does not mark its control invalid for an empty field error with nothing to show', async () => {
    const harness = new FieldHarness();
    harness.add(TextInput);
    harness.add(FieldError);
    await harness.stable();
    expect(harness.field.instance.isInvalid()).toBe(false);
  });

  it('shows the first validation error of its control in an empty field error', async () => {
    const harness = new FieldHarness();
    harness.add(TextInput, undefined, { touched: true, errors: [{ kind: 'required', message: 'Name is required.' }] });
    harness.add(FieldHint, 'As it appears on the sheet.');
    harness.add(FieldError);
    await harness.stable();
    expect(harness.field.instance.errorMessage()).toBe('Name is required.');
    expect(harness.described(input(harness))).toStrictEqual(['Name is required.', 'As it appears on the sheet.']);
    expect(input(harness).getAttribute('aria-invalid')).toBe('true');
  });

  it('hides an empty field error, and leaves it out of the description, while its control has no message', async () => {
    const harness = new FieldHarness();
    const control = harness.add(TextInput, undefined, { errors: [{ kind: 'required', message: 'Name is required.' }] });
    harness.add(FieldError);
    await harness.stable();
    expect(harness.field.instance.describedBy()).toBeUndefined();
    expect(input(harness).hasAttribute('aria-invalid')).toBe(false);
    control.setInput('touched', true);
    await harness.stable();
    expect(harness.field.instance.describedBy()).toBe(harness.field.instance.errorId);
  });

  it('marks its control required, and its label, when the field or the control is required', async () => {
    const harness = new FieldHarness();
    harness.add(Label, 'Name');
    harness.add(TextInput);
    await harness.stable();
    expect(input(harness).hasAttribute('aria-required')).toBe(false);
    expect(harness.root.querySelector('label span')).toBeNull();
    harness.field.setInput('required', true);
    await harness.stable();
    expect(input(harness).getAttribute('aria-required')).toBe('true');
    expect(harness.root.querySelector('label span')).not.toBeNull();
  });

  it('puts the label beside its control when horizontal, above it otherwise', () => {
    const label = document.createElement('fr-label');

    const field = createComponent(Field, {
      environmentInjector: TestBed.inject(EnvironmentInjector),
      projectableNodes: [[label], [document.createElement('fr-text-input')]],
    });

    field.changeDetectorRef.detectChanges();

    const host: HTMLElement = field.location.nativeElement;

    expect(host.firstElementChild?.className).toContain('flex-col');

    field.setInput('orientation', FieldOrientation.Horizontal);
    field.changeDetectorRef.detectChanges();

    expect(host.firstElementChild?.className).toContain('flex-row');

    expect(label.parentElement?.className).toContain('shrink-0');
    field.destroy();
  });

  it('shows the first error that has a message, and the first control that has one', async () => {
    const harness = new FieldHarness();
    harness.add(TextInput, undefined, {
      touched: true,
      errors: [{ kind: 'required' }, { kind: 'min', message: 'Too short.' }],
    });

    const second = harness.add(TextInput, undefined, {
      touched: true,
      errors: [{ kind: 'max', message: 'Too long.' }],
    });

    await harness.stable();
    expect(harness.field.instance.errorMessage()).toBe('Too short.');
    second.destroy();
    await harness.stable();
    expect(harness.field.instance.errorMessage()).toBe('Too short.');
  });

  it('forgets a control once it is destroyed', async () => {
    const harness = new FieldHarness();

    const control = harness.add(TextInput, undefined, {
      touched: true,
      required: true,
      errors: [{ kind: 'required', message: 'Name is required.' }],
    });

    await harness.stable();
    expect(harness.field.instance.isRequired()).toBe(true);
    expect(harness.field.instance.isInvalid()).toBe(true);
    control.destroy();
    await harness.stable();
    expect(harness.field.instance.errorMessage()).toBeUndefined();
    expect(harness.field.instance.isRequired()).toBe(false);
    expect(harness.field.instance.isInvalid()).toBe(false);
  });

  it('marks the control required from its own input, and holds back a form-bound invalid until touched', async () => {
    const harness = new FieldHarness();

    const control = harness.add(TextInput, undefined, {
      required: true,
      invalid: true,
      errors: [{ kind: 'required', message: 'Name is required.' }],
    });

    await harness.stable();
    expect(input(harness).getAttribute('aria-required')).toBe('true');
    expect(input(harness).hasAttribute('aria-invalid')).toBe(false);
    control.setInput('touched', true);
    await harness.stable();
    expect(input(harness).getAttribute('aria-invalid')).toBe('true');
  });
});
