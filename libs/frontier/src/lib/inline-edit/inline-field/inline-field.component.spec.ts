import { ApplicationRef, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import * as z from 'zod';

import { InlineFieldHost } from '../../testing/inline-field-host';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { toneVariants } from '../../tokens';
import { InlineEdit, InlineEditStatus } from '../inline-edit';
import { InlineField } from './inline-field.component';

class ConflictError extends Error {
  public override readonly name = 'ConflictError';
}

interface Rendered {
  readonly host: HTMLElement;
  readonly edit: InlineEdit<string>;
  readonly source: WritableSignal<string | undefined>;
  /** Every value the save was asked for, in order. */
  readonly saved: Array<string>;
  readonly stable: () => Promise<void>;
}

interface Options {
  /** No server value yet. */
  readonly loading?: boolean;
  /** What a save does; defaults to storing the value like the server would. */
  readonly save?: (value: string) => Promise<void>;
  /** A warning about the value as it stands. */
  readonly notice?: string;
  /** A button ahead of the editor, in the same projected element, the editor marked `data-autofocus`. */
  readonly leading?: boolean;
}

/** Renders the host in the document, so focus moves. */
async function render({ loading = false, save, notice, leading = false }: Options = {}): Promise<Rendered> {
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
  const appRef = TestBed.inject(ApplicationRef);
  const source = signal<string | undefined>(loading ? undefined : 'Valeros');

  const saved: Array<string> = [];

  const saveAndRecord = async (value: string): Promise<void> => {
    saved.push(value);
    await (
      save ??
      (async (stored): Promise<void> => {
        source.set(stored);
      })
    )(value);
  };

  const edit = new InlineEdit<string>({
    source,
    empty: '',
    schema: z.string().trim().min(1),
    save: saveAndRecord,
    isConflict: (error): boolean => error instanceof ConflictError,
  });

  const fixture = TestBed.createComponent(InlineFieldHost);
  fixture.componentRef.setInput('edit', edit);
  fixture.componentRef.setInput('notice', notice);
  fixture.componentRef.setInput('leading', leading);
  onTestFinished(() => {
    fixture.destroy();
  });

  const stable = async (): Promise<void> => {
    await appRef.whenStable();
  };

  await stable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const host = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('fr-inline-field');

  if (host === null) {
    throw new Error('Expected the field to render');
  }

  return { host, edit, source, saved, stable };
}

function readButton(rendered: Rendered): HTMLButtonElement | null {
  return rendered.host.querySelector('button[aria-label^="Edit"]');
}

function editorInput(rendered: Rendered): HTMLInputElement | null {
  return rendered.host.querySelector('[frInlineEditor] input');
}

async function open(rendered: Rendered): Promise<HTMLInputElement> {
  readButton(rendered)?.click();
  await rendered.stable();
  const editor = editorInput(rendered);

  if (editor === null) {
    throw new Error('Expected the editor to open');
  }

  return editor;
}

async function type(rendered: Rendered, editor: HTMLInputElement, text: string): Promise<void> {
  editor.value = text;
  editor.dispatchEvent(new Event('input'));
  await rendered.stable();
}

async function press(rendered: Rendered, editor: HTMLInputElement, key: 'Enter' | 'Escape'): Promise<void> {
  editor.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  await rendered.edit.settled();
  await rendered.stable();
}

function revertButton(rendered: Rendered): HTMLButtonElement {
  const button = [...rendered.host.querySelectorAll('button')].find(
    (element) => element.getAttribute('aria-label') === 'Revert',
  );

  if (button === undefined) {
    throw new Error('Expected Revert');
  }

  return button;
}

function alertText(rendered: Rendered): string | undefined {
  return rendered.host.querySelector('[role="alert"]')?.textContent.trim();
}

describe(InlineField, () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the label and a skeleton while the value loads, and cannot be opened', async () => {
    const rendered = await render({ loading: true });
    expect(rendered.host.textContent.trim()).toBe('Name');
    expect(rendered.host.querySelector('fr-skeleton')).not.toBeNull();
    expect(rendered.host.querySelector('button')).toBeNull();
    expect(editorInput(rendered)).toBeNull();
  });

  it('shows the value as a button named for editing it, with the editor not rendered', async () => {
    const rendered = await render();
    expect(readButton(rendered)?.textContent.trim()).toBe('Valeros');
    expect(readButton(rendered)?.getAttribute('aria-label')).toBe('Edit Name: Valeros');
    expect(editorInput(rendered)).toBeNull();
  });

  it('swaps the read view for the projected editor on a press, and focuses it', async () => {
    const rendered = await render();
    const editor = await open(rendered);
    expect(readButton(rendered)).toBeNull();
    expect(editor.value).toBe('Valeros');
    expect(document.activeElement).toBe(editor);
  });

  it('focuses the control marked data-autofocus, not the first one ahead of it', async () => {
    const rendered = await render({ leading: true });
    const editor = await open(rendered);
    expect(document.activeElement).toBe(editor);
  });

  it('saves a typed change at once on Enter, then shows it saved', async () => {
    const rendered = await render();
    const editor = await open(rendered);
    await type(rendered, editor, 'Seelah');
    await press(rendered, editor, 'Enter');
    expect(rendered.saved).toStrictEqual(['Seelah']);
    expect(rendered.edit.status()).toBe(InlineEditStatus.Success);
    expect(rendered.host.querySelector('[role="status"]')?.textContent.trim()).toBe('Saved');
  });

  it('drops an unsaved change on Escape and goes back to the read view', async () => {
    const rendered = await render();
    const editor = await open(rendered);
    await type(rendered, editor, 'Seelah');
    await press(rendered, editor, 'Escape');
    expect(rendered.saved).toStrictEqual([]);
    expect(editorInput(rendered)).toBeNull();
    expect(readButton(rendered)?.textContent.trim()).toBe('Valeros');
  });

  it('saves and closes when focus leaves the field', async () => {
    const rendered = await render();
    const editor = await open(rendered);
    await type(rendered, editor, 'Seelah');
    editor.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
    await rendered.edit.settled();
    await rendered.stable();
    expect(rendered.saved).toStrictEqual(['Seelah']);
    expect(readButton(rendered)?.textContent.trim()).toBe('Seelah');
  });

  it('stays open when focus moves to Revert, inside the field', async () => {
    const rendered = await render();
    const editor = await open(rendered);
    await type(rendered, editor, 'Seelah');
    await press(rendered, editor, 'Enter');
    editor.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: revertButton(rendered) }));
    await rendered.stable();
    expect(rendered.edit.open()).toBe(true);
    expect(editorInput(rendered)).not.toBeNull();
  });

  it('shows a validation problem inline and keeps an invalid draft open and unsaved', async () => {
    const rendered = await render();
    const editor = await open(rendered);
    await type(rendered, editor, ' ');
    expect(alertText(rendered)).not.toBe('');
    expect(rendered.host.querySelector('[role="alert"]')?.parentElement?.classList).toContain(toneVariants.danger);
    editor.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
    await press(rendered, editor, 'Enter');
    expect(rendered.saved).toStrictEqual([]);
    expect(editorInput(rendered)).not.toBeNull();
  });

  it('reports a failed save inline as a problem', async () => {
    const rendered = await render({
      save: async () => {
        throw new Error('Offline');
      },
    });

    const editor = await open(rendered);
    await type(rendered, editor, 'Seelah');
    await press(rendered, editor, 'Enter');
    expect(alertText(rendered)).toBe('Could not save. Try again.');
    expect(rendered.host.querySelector('[role="alert"]')?.parentElement?.classList).toContain(toneVariants.danger);
  });

  it('reports a conflict inline as a warning', async () => {
    const rendered = await render({
      save: async () => {
        throw new ConflictError();
      },
    });

    const editor = await open(rendered);
    await type(rendered, editor, 'Seelah');
    await press(rendered, editor, 'Enter');
    expect(alertText(rendered)).toBe('Changed elsewhere. Showing the latest version.');
    expect(rendered.host.querySelector('[role="alert"]')?.parentElement?.classList).toContain(toneVariants.warning);
  });

  it('is busy while a save is in flight', async () => {
    const gate = Promise.withResolvers<undefined>();

    const rendered = await render({
      save: async (value) => {
        await gate.promise;
        rendered.source.set(value);
      },
    });

    const editor = await open(rendered);
    await type(rendered, editor, 'Seelah');
    editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await rendered.stable();
    expect(rendered.host.getAttribute('aria-busy')).toBe('true');
    gate.resolve(undefined);
    await rendered.edit.settled();
    await rendered.stable();
    expect(rendered.host.hasAttribute('aria-busy')).toBe(false);
  });

  it('shows a notice under the value, read out with the edit button', async () => {
    const rendered = await render({ notice: 'Counts for nothing' });
    const message = rendered.host.querySelector('fr-alert');
    expect(message?.textContent.trim()).toBe('Counts for nothing');
    const describedBy = readButton(rendered)?.getAttribute('aria-describedby');
    expect(describedBy).toBe(message?.querySelector('[role]')?.id);
    expect(document.querySelector(`#${String(describedBy)}`)?.textContent.trim()).toBe('Counts for nothing');
  });

  it('leaves the edit button undescribed without a notice', async () => {
    const rendered = await render();
    expect(readButton(rendered)?.hasAttribute('aria-describedby')).toBe(false);
  });

  it('names the editor with the label and sets it as the label target', async () => {
    const rendered = await render();
    const editor = await open(rendered);
    const label = rendered.host.querySelector('label');
    expect(label?.textContent.trim()).toBe('Name');
    expect(label?.getAttribute('for')).toBe(editor.id);
    expect(editor.getAttribute('aria-label')).toBe('Name');
  });

  it('describes the editor by the notice and marks it invalid with a problem showing', async () => {
    const rendered = await render({ notice: 'This name is taken.' });
    const editor = await open(rendered);
    const noticeId = String(editor.getAttribute('aria-describedby'));
    expect(rendered.host.querySelector(`[id="${noticeId}"]`)?.textContent.trim()).toBe('This name is taken.');
    expect(editor.getAttribute('aria-invalid')).toBeNull();
    await type(rendered, editor, ' ');
    expect(editor.getAttribute('aria-invalid')).toBe('true');
    expect(editor.getAttribute('aria-describedby')).toMatch(/message.*notice|notice.*message/u);
  });

  it('shows the draft in the editor as the edit changes it', async () => {
    const rendered = await render();
    const editor = await open(rendered);
    rendered.edit.change('Seelah');
    await rendered.stable();
    expect(editor.value).toBe('Seelah');
  });
});
