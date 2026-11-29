import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import type { Mock } from 'vitest';
import * as z from 'zod';

import { InlineFieldHost } from '../testing/inline-field-host';
import { provideFrontierI18nTesting } from '../testing/provide-frontier-i18n-testing';
import { InlineEdit } from './inline-edit';
import { InlineEditor } from './inline-editor.directive';

interface Edited<TValue> {
  readonly edit: InlineEdit<TValue>;
  readonly save: Mock<(value: TValue) => Promise<void>>;
}

function edited<TValue>(initial: TValue, empty: TValue, schema: z.ZodType): Edited<TValue> {
  const source = signal<TValue | undefined>(initial);

  const save = vi.fn<(value: TValue) => Promise<void>>(async (value) => {
    source.set(value);
  });

  return { edit: new InlineEdit<TValue>({ source, empty, schema, save }), save };
}

const textEdited = (): Edited<string> => edited('Valeros', '', z.string().min(1));
const numberEdited = (): Edited<number> => edited(3, 0, z.number().int().min(1));
const toggleEdited = (): Edited<boolean> => edited(false, false, z.boolean());

async function stable(): Promise<void> {
  await TestBed.inject(ApplicationRef).whenStable();
}

/** Renders the host with the edit, and opens the editor. */
async function open(
  name: 'edit' | 'numberEdit',
  edit: InlineEdit<string> | InlineEdit<number>,
): Promise<HTMLInputElement> {
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
  const fixture = TestBed.createComponent(InlineFieldHost);
  fixture.componentRef.setInput(name, edit);
  onTestFinished(() => {
    fixture.destroy();
  });
  await stable();
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const host = fixture.nativeElement as HTMLElement;
  host.querySelector('button')?.click();
  await stable();
  const editor = host.querySelector('[frInlineEditor] input');

  if (!(editor instanceof HTMLInputElement)) {
    throw new TypeError('Expected the editor to open');
  }

  return editor;
}

async function typeInto(editor: HTMLInputElement, text: string): Promise<void> {
  editor.value = text;
  editor.dispatchEvent(new Event('input'));
  await stable();
}

function press(editor: HTMLInputElement, key: 'Enter' | 'Escape'): void {
  editor.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe(InlineEditor, () => {
  it('shows the draft in the control it sits on, and follows the edit', async () => {
    const { edit } = textEdited();
    const editor = await open('edit', edit);
    expect(editor.value).toBe('Valeros');
    edit.change('Seelah');
    await stable();
    expect(editor.value).toBe('Seelah');
  });

  it('sends what is typed to the edit once, and saves it on Enter', async () => {
    const { edit, save } = textEdited();
    const change = vi.spyOn(edit, 'change');
    const editor = await open('edit', edit);
    await typeInto(editor, 'Seelah');
    expect(change).toHaveBeenCalledExactlyOnceWith('Seelah');
    press(editor, 'Enter');
    await edit.settled();
    expect(save).toHaveBeenCalledExactlyOnceWith('Seelah');
  });

  it('drops an unsaved change on Escape', async () => {
    const { edit, save } = textEdited();
    const editor = await open('edit', edit);
    await typeInto(editor, 'Seelah');
    press(editor, 'Escape');
    await stable();
    expect(save).not.toHaveBeenCalled();
    expect(edit.open()).toBe(false);
  });

  it('wires a number input without its entered output', async () => {
    const { edit, save } = numberEdited();
    const editor = await open('numberEdit', edit);
    expect(editor.value).toBe('3');
    await typeInto(editor, '5');
    press(editor, 'Enter');
    await edit.settled();
    expect(save).toHaveBeenCalledExactlyOnceWith(5);
  });

  it('saves a toggle pressed once, from the value and the commit it sends together', async () => {
    const { edit, save } = toggleEdited();
    TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
    const fixture = TestBed.createComponent(InlineFieldHost);
    fixture.componentRef.setInput('toggleEdit', edit);
    onTestFinished(() => {
      fixture.destroy();
    });
    await stable();
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const host = fixture.nativeElement as HTMLElement;
    host.querySelector('button')?.click();
    await stable();
    host.querySelector<HTMLButtonElement>('fr-toggle-button button')?.click();
    await edit.settled();
    expect(save).toHaveBeenCalledExactlyOnceWith(true);
  });
});
