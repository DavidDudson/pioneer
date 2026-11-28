import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core';
import { cva } from 'class-variance-authority';

import { uniqueId } from '../../ids';
import { elevationVariants } from '../../tokens';
import { FocusReturn } from '../sheet/focus-return';
import { Sheet } from '../sheet/sheet.component';
import { showDialog } from '../sheet/show-dialog';

const panelClasses = cva(
  `m-auto w-drawer-default max-w-full border p-md text-fg-default backdrop:bg-surface-overlay ${elevationVariants.modal}`,
)();

/**
 * A small modal `<dialog>` over the page: focus is trapped, Escape and the close button close it and the page behind
 * is inert. Frontier allows modals only where a page asks for one by name (the drawer below `lg` is the other); use it
 * for a short task that must finish before the page is used again, never for reading. Opening moves focus to the
 * title; closing returns it to what had focus when it opened. It renders nothing while closed.
 *
 * ```html
 * <fr-modal [(open)]="open" [title]="'hp.title' | transloco">…controls…</fr-modal>
 * ```
 */
@Component({
  selector: 'fr-modal',
  imports: [Sheet],
  templateUrl: './modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class Modal {
  /** Shown in the header and naming the dialog, already translated. */
  public readonly title = input.required<string>();
  public readonly open = model(false);

  protected readonly panelClasses = panelClasses;
  protected readonly titleId = uniqueId('fr-modal-title');

  readonly #focusReturn = new FocusReturn(inject(DOCUMENT), inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  private readonly sheet = viewChild(Sheet);
  private readonly panel = viewChild<ElementRef<HTMLDialogElement>>('panel');
  #shown: HTMLDialogElement | undefined;

  public constructor() {
    effect(() => {
      const open = this.open();
      untracked(() => {
        if (open) {
          this.#focusReturn.remember();
        } else {
          this.#focusReturn.restore();
        }
      });
    });
    // Runs once the dialog exists: it is only in the page while open.
    effect(() => {
      const dialog = this.panel()?.nativeElement;
      untracked(() => {
        if (dialog === undefined) {
          this.#shown = undefined;
        } else if (this.#shown !== dialog) {
          this.#shown = dialog;
          showDialog(dialog);
          this.sheet()?.focusTitle();
        }
      });
    });
  }

  public close(): void {
    this.open.set(false);
  }

  /** Escape would only close the dialog; close the modal, so `open` and focus follow. */
  protected cancelFromDialog(event: Event): void {
    event.preventDefault();
    this.close();
  }
}
