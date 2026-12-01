import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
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

const panelVariants = cva(
  `m-auto max-w-full border p-md text-fg-default backdrop:bg-surface-overlay ${elevationVariants.modal}`,
  {
    variants: {
      size: {
        compact: 'w-drawer-default',
        // Full screen on a phone, where the width runs out; a tall, wide sheet beyond it, for a table.
        sheet: 'flex h-dvh max-h-dvh w-modal-sheet flex-col',
      },
    },
  },
);

/** How big a modal is: `compact` for a short task, `sheet` for one that needs room, such as a table to pick from. */
export const ModalSize = { Compact: 'compact', Sheet: 'sheet' } as const;

export type ModalSize = (typeof ModalSize)[keyof typeof ModalSize];

/**
 * A small modal `<dialog>` over the page: focus is trapped, Escape and the close button close it and the page behind
 * is inert. Frontier allows modals only where a page asks for one by name (the drawer below `lg` and the table `fr-picker`
 * opens are the others); use it for a short task that must finish before the page is used again, never for reading.
 * `size="sheet"` is for a task that needs room: full screen on a phone, a tall wide panel beyond it. Opening moves focus to the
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
  /** `sheet` fills a phone's screen and is a tall, wide panel beyond it. */
  public readonly size = input<ModalSize>(ModalSize.Compact);

  protected readonly panelClasses = computed(() => panelVariants({ size: this.size() }));
  protected readonly titleId = uniqueId('fr-modal-title');

  readonly #focusReturn = new FocusReturn(inject(DOCUMENT), inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  private readonly sheet = viewChild(Sheet);
  private readonly panel = viewChild<ElementRef<HTMLDialogElement>>('panel');
  #shown: HTMLDialogElement | undefined;

  public constructor() {
    effect(() => {
      const open = this.open();
      untracked(() => {
        this.#focusReturn.track(open);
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
