import { ChangeDetectionStrategy, Component, input, output, viewChild } from '@angular/core';
import type { ElementRef } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { cva } from 'class-variance-authority';
import { X } from 'lucide';

import { Button, ButtonVariant } from '../../actions/button/button.component';
import { Icon } from '../../icon/icon.component';
import { Heading } from '../../text/heading/heading.component';

const contentClasses = cva('flex min-w-none flex-1 flex-col gap-md')();
const headerClasses = cva('flex items-center justify-between gap-sm')();
const headingClasses = cva('min-w-none focus:outline-hidden')();

/**
 * What the modal and the drawer hold in common: a header with the title and a close button above the projected
 * content. The title element carries `titleId`, so the surface around the sheet (a `<dialog>` or an `<aside>`) names
 * itself with `aria-labelledby`, and `focusTitle()` moves focus to it when the surface opens. It draws no surface of
 * its own; use `fr-modal` or `fr-drawer` instead of placing it directly.
 *
 * ```html
 * <dialog [attr.aria-labelledby]="id">
 *   <fr-sheet [title]="title" [titleId]="id" (closed)="close()">…content…</fr-sheet>
 * </dialog>
 * ```
 */
@Component({
  selector: 'fr-sheet',
  imports: [Button, Heading, Icon, TranslocoPipe],
  templateUrl: './sheet.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class Sheet {
  /** Shown in the header and naming the surface, already translated. */
  public readonly title = input.required<string>();
  /** The id of the title element, for the surface's `aria-labelledby`. */
  public readonly titleId = input.required<string>();
  /** The close button was pressed. */
  public readonly closed = output();

  protected readonly closeIcon = X;
  protected readonly ButtonVariant = ButtonVariant;
  protected readonly contentClasses = contentClasses;
  protected readonly headerClasses = headerClasses;
  protected readonly headingClasses = headingClasses;

  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');

  public focusTitle(): void {
    this.heading().nativeElement.focus();
  }
}
