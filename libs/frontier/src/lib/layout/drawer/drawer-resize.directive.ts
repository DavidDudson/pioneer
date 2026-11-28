import { DOCUMENT } from '@angular/common';
import { Directive, ElementRef, inject, model } from '@angular/core';
import { clamp } from '@pioneer/shared/utils';

import { measureClass, WIDTH_PROBE_CLASSES } from './drawer-overlay';
import type { DrawerWidth } from './drawer-width';
import { nearestWidth, WIDTHS } from './drawer-width';

/**
 * The drawer's resize handle: a vertical separator that steps the width by arrow keys, Home and End, or by a drag that
 * snaps to the nearest width. It sits at the start edge of the drawer's panel, which it measures against, so the
 * panel's own right edge is where a drag is measured from. The labels (`aria-label`, `aria-valuetext`) belong to the
 * drawer, which owns the message keys.
 *
 * ```html
 * <div [(frDrawerResize)]="width" [attr.aria-label]="label"></div>
 * ```
 */
@Directive({
  selector: '[frDrawerResize]',
  host: {
    role: 'separator',
    tabindex: '0',
    'aria-orientation': 'vertical',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'maxIndex',
    '[attr.aria-valuenow]': 'index()',
    '(keydown)': 'stepFromKeyboard($event)',
    '(pointerdown)': 'startDrag($event)',
    '(pointermove)': 'drag($event)',
    '(pointerup)': 'endDrag($event)',
    '(pointercancel)': 'endDrag($event)',
  },
})
export class DrawerResize {
  public readonly width = model.required<DrawerWidth>({ alias: 'frDrawerResize' });

  protected readonly maxIndex = WIDTHS.length - 1;

  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private measured: Readonly<Record<DrawerWidth, number>> | undefined;

  protected index(): number {
    return WIDTHS.indexOf(this.width());
  }

  /** Arrow keys step the width: toward the left grows the drawer, since its edge faces the content. */
  protected stepFromKeyboard(event: KeyboardEvent): void {
    const index = this.index();

    const next = {
      ArrowLeft: index + 1,
      ArrowUp: index + 1,
      ArrowRight: index - 1,
      ArrowDown: index - 1,
      Home: 0,
      End: this.maxIndex,
    }[event.key];

    if (next === undefined) {
      return;
    }

    event.preventDefault();
    const width = WIDTHS[clamp(next, 0, this.maxIndex)];

    if (width !== undefined) {
      this.width.set(width);
    }
  }

  protected startDrag(event: PointerEvent): void {
    event.preventDefault();
    this.host.nativeElement.setPointerCapture(event.pointerId);
    this.measured = {
      narrow: measureClass(this.document, WIDTH_PROBE_CLASSES.narrow),
      default: measureClass(this.document, WIDTH_PROBE_CLASSES.default),
      wide: measureClass(this.document, WIDTH_PROBE_CLASSES.wide),
    };
  }

  protected drag(event: PointerEvent): void {
    const { measured } = this;
    const panel = this.host.nativeElement.parentElement;

    if (measured === undefined || panel === null || !this.host.nativeElement.hasPointerCapture(event.pointerId)) {
      return;
    }

    this.width.set(nearestWidth(panel.getBoundingClientRect().right - event.clientX, measured));
  }

  protected endDrag(event: PointerEvent): void {
    if (this.host.nativeElement.hasPointerCapture(event.pointerId)) {
      this.host.nativeElement.releasePointerCapture(event.pointerId);
    }

    this.measured = undefined;
  }
}
