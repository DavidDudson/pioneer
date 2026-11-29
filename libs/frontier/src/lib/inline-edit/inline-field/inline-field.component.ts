import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { Button } from '../../actions/button/button.component';
import { Alert, AlertTone } from '../../feedback/alert/alert.component';
import { Skeleton } from '../../feedback/skeleton/skeleton.component';
import { FieldContext } from '../../forms/field/field-context';
import type { FieldControl } from '../../forms/field/field-context';
import { Label } from '../../forms/field/label/label.component';
import { uniqueId } from '../../ids';
import { Stack } from '../../layout/stack/stack.component';
import type { InlineEdit } from '../inline-edit';
import { InlineEditStatus } from '../inline-edit';
import { SaveStatus } from '../save-status/save-status.component';

const FOCUSABLE = 'input, textarea, button, [tabindex]:not([tabindex="-1"])';

/** Marks where focus goes when an editor has controls ahead of the one to type in (a filter panel above a picker). */
const AUTOFOCUS = '[data-autofocus]';

/**
 * Chrome for one inline-editable value: label, read view, per-field skeleton,
 * saving text, saved tick, Revert, error/conflict message. No save or cancel
 * buttons: the value saves itself (see `InlineEdit`). The editor control is
 * projected, focused when opened, and only rendered while open. It is focused at its first control, or at the first
 * control inside an element marked `data-autofocus` when other controls come ahead of the one to type in:
 *
 * ```html
 * <fr-inline-field label="Name" [edit]="name">
 *   <fr-text-input frInlineEditor />
 * </fr-inline-field>
 * ```
 *
 * `frInlineEditor` wires the control to the edit and gives it this field's context: the label names it, and the
 * message and notice describe it. An editor made of several parts marks its frame `frInlineEditorFrame` and puts
 * `frInlineEditor` on the control inside.
 */
@Component({
  selector: 'fr-inline-field',
  imports: [Button, Alert, Label, SaveStatus, Skeleton, Stack, TranslocoPipe],
  templateUrl: './inline-field.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [{ provide: FieldContext, useFactory: (): FieldContext => inject(InlineField) }],
  host: { class: 'block', '[attr.aria-busy]': 'edit().busy() || null' },
})
export class InlineField<TValue> extends FieldContext {
  public readonly label = input.required<string>();
  public readonly edit = input.required<InlineEdit<TValue>>();
  /** A warning about the value as it stands (a pick that counts for nothing), shown under it and read with it. */
  public readonly notice = input<string | undefined>(undefined);

  readonly #id = uniqueId('fr-inline-field');
  public readonly controlId = `${this.#id}-control`;
  public readonly labelId = `${this.#id}-label`;
  protected readonly messageId = `${this.#id}-message`;
  protected readonly noticeId = `${this.#id}-notice`;
  public readonly labelText = computed<string | undefined>(() => this.label());
  readonly #controls = signal<ReadonlyArray<FieldControl>>([]);
  public readonly isRequired = computed(() => this.#controls().some((control) => control.required()));

  protected readonly Status = InlineEditStatus;
  protected readonly status = computed(() => this.edit().status());
  protected readonly message = computed(() => this.edit().validationError() ?? this.edit().error());
  protected readonly messageTone = computed(() =>
    this.status() === InlineEditStatus.Conflict && this.edit().validationError() === undefined
      ? AlertTone.Warning
      : AlertTone.Danger,
  );

  /** The editor is described by the message and the notice while they show. */
  public readonly describedBy = computed(() => {
    const ids = [this.message() === undefined ? '' : this.messageId, this.notice() === undefined ? '' : this.noticeId];

    return ids.filter(Boolean).join(' ') || undefined;
  });
  public readonly isInvalid = computed(() => this.message() !== undefined && this.messageTone() === AlertTone.Danger);

  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly editor = viewChild<string, ElementRef<HTMLElement>>('editor', { read: ElementRef });

  public constructor() {
    super();
    afterRenderEffect(() => {
      const editor = this.editor()?.nativeElement;

      if (editor !== undefined && !editor.contains(document.activeElement)) {
        const start = editor.querySelector<HTMLElement>(AUTOFOCUS) ?? editor;
        start.querySelector<HTMLElement>(FOCUSABLE)?.focus();
      }
    });
  }

  /** Called by the editor's control; returns the unregister function. */
  public readonly registerControl = (control: FieldControl): (() => void) => {
    this.#controls.update((controls) => [...controls, control]);

    return (): void => {
      this.#controls.update((controls) => controls.filter((other) => other !== control));
    };
  };

  /** Close only when focus leaves the whole field (not when it moves to Revert or a listbox). */
  protected focusOut(event: FocusEvent): void {
    const next = event.relatedTarget;

    if (!(next instanceof Node) || !this.#host.nativeElement.contains(next)) {
      this.edit().close();
    }
  }
}
