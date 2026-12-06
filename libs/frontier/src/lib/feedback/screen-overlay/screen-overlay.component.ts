import type { ElementRef } from '@angular/core';
import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { cva } from 'class-variance-authority';

const surfaceClasses = cva('size-full')();

/**
 * A transparent layer over the whole viewport that never takes a click, focus or a screen reader's attention: a canvas
 * to draw across the page (ADR-0074). `surface` is the element a library draws into; projected content, such as an
 * `fr-screen-flash`, sits over it.
 *
 * ```html
 * <fr-screen-overlay><fr-screen-flash tone="celebrate" /></fr-screen-overlay>
 * ```
 */
@Component({
  selector: 'fr-screen-overlay',
  templateUrl: './screen-overlay.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'pointer-events-none fixed inset-none z-overlay block', 'aria-hidden': 'true' },
})
export class ScreenOverlay {
  /** The full-size element the overlay's content is drawn into. */
  public readonly surface = viewChild.required<ElementRef<HTMLElement>>('surface');

  protected readonly surfaceClass = surfaceClasses;
}
