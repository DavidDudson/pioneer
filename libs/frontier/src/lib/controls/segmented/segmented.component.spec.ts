import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { Moon } from 'lucide';
import { describe, expect, it } from 'vitest';

import { Label } from '../../forms/field/label/label.component';
import { FieldHarness } from '../../testing/field-harness';
import { Segmented } from './segmented.component';

function render(value: string | undefined): ComponentFixture<Segmented<string>> {
  const fixture = TestBed.createComponent(Segmented<string>);
  fixture.componentRef.setInput('options', [
    { value: 'feet', label: 'Feet' },
    { value: 'metres', label: 'Metres' },
  ]);
  fixture.componentRef.setInput('value', value);
  fixture.componentRef.setInput('ariaLabel', 'Unit');
  fixture.detectChanges();

  return fixture;
}

function buttons(fixture: ComponentFixture<Segmented<string>>): Array<HTMLButtonElement> {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
}

describe(Segmented, () => {
  it('marks only the chosen option as checked, as a radio', () => {
    const fixture = render('metres');
    expect(buttons(fixture).map((button) => button.getAttribute('role'))).toStrictEqual(['radio', 'radio']);
    expect(buttons(fixture).map((button) => button.getAttribute('aria-checked'))).toStrictEqual(['false', 'true']);
    expect(buttons(fixture).map((button) => button.hasAttribute('aria-pressed'))).toStrictEqual([false, false]);
  });

  it('gives the field control id to the first option, so the label names a real button', async () => {
    const harness = new FieldHarness();
    harness.add(Label, 'Unit');
    harness.add(Segmented<string>, undefined, {
      options: [
        { value: 'feet', label: 'Feet' },
        { value: 'metres', label: 'Metres' },
      ],
    });
    await harness.stable();
    const [first, second] = harness.root.querySelectorAll('button');
    expect(first?.id).toBe(harness.field.instance.controlId);
    expect(second?.hasAttribute('id')).toBe(false);
    expect(harness.root.querySelector('label')?.htmlFor).toBe(first?.id);
  });

  it('leaves the id off the group: a label for it would name no control', () => {
    const fixture = render('feet');
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const group = (fixture.nativeElement as HTMLElement).querySelector('[role="radiogroup"]');
    expect(group?.hasAttribute('id')).toBe(false);
  });

  it('labels the group', () => {
    const fixture = render(undefined);
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const group = (fixture.nativeElement as HTMLElement).querySelector('[role="radiogroup"]');
    expect(group?.getAttribute('aria-label')).toBe('Unit');
  });

  it('picks an option and commits', () => {
    const fixture = render('feet');
    let commits = 0;
    fixture.componentInstance.committed.subscribe(() => {
      commits += 1;
    });
    buttons(fixture)[1]?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe('metres');
    expect(commits).toBe(1);
  });

  it('ignores a press on the chosen option', () => {
    const fixture = render('feet');
    let commits = 0;
    fixture.componentInstance.committed.subscribe(() => {
      commits += 1;
    });
    buttons(fixture)[0]?.click();
    expect(fixture.componentInstance.value()).toBe('feet');
    expect(commits).toBe(0);
  });

  it('makes the chosen option the only tab stop', () => {
    const fixture = render('metres');
    expect(buttons(fixture).map((button) => button.getAttribute('tabindex'))).toStrictEqual(['-1', '0']);
  });

  it('moves focus with the arrow keys without picking', () => {
    const fixture = render('feet');
    const [feet, metres] = buttons(fixture);
    feet?.focus();
    feet?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(metres);
    expect(fixture.componentInstance.value()).toBe('feet');
  });

  it('announces an invalid group', () => {
    const fixture = render(undefined);
    fixture.componentRef.setInput('invalid', true);
    fixture.detectChanges();
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const group = (fixture.nativeElement as HTMLElement).querySelector('[role="radiogroup"]');
    expect(group?.getAttribute('aria-invalid')).toBe('true');
  });

  it('shows an option with an icon as an icon-only button named by its label', () => {
    const fixture = TestBed.createComponent(Segmented<string>);
    fixture.componentRef.setInput('options', [
      { value: 'dark', label: 'Dark', icon: Moon },
      { value: 'light', label: 'Light' },
    ]);
    fixture.detectChanges();
    const [dark, light] = buttons(fixture);
    expect(dark?.getAttribute('aria-label')).toBe('Dark');
    expect(dark?.textContent.trim()).toBe('');
    expect(dark?.querySelector('svg')).not.toBeNull();
    expect(light?.textContent.trim()).toBe('Light');
    expect(light?.hasAttribute('aria-label')).toBe(false);
  });
});
