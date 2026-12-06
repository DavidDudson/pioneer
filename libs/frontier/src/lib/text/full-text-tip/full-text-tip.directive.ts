import { Overlay } from '@angular/cdk/overlay';
import type { OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { booleanAttribute, DestroyRef, Directive, effect, ElementRef, inject, input, signal } from '@angular/core';
import { Milliseconds } from '@pioneer/shared/kernel';
import { timer } from 'rxjs';
import type { Subscription } from 'rxjs';

import { uniqueId } from '../../ids';
import { OverlayAlign, overlayPositions } from '../../overlay-positions';
import { FullTextTipPanel } from './full-text-tip.component';

/** How long a finger rests on truncated text inside a link or button before the full text shows. */
const LONG_PRESS: Milliseconds = Milliseconds.parse(500);

const POSITIONS = overlayPositions(OverlayAlign.Start);

/** Whether the element shows less than it holds: a line cut by `truncate` or lines cut by `line-clamp`. */
export function isTruncated(element: HTMLElement): boolean {
  return element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight;
}

/**
 * Shows the full text of an element in a tooltip while it is cut off with an ellipsis, and never while it fits. The
 * tooltip text is the element's own text, so it is the visible message and never a second copy. It opens on hover
 * and focus; a keyboard reaches truncated text because the element takes a tab stop while it is cut (unless it sits
 * in a link or button, which is the stop and opens the tooltip on its own focus). Touch: a tap opens it (a long
 * press, inside a link or button, so the tap still follows the link); a tap elsewhere or Escape closes it.
 * Put it on the element that carries the `truncate` or `line-clamp` class.
 */
@Directive({
  selector: '[frFullTextTip]',
  host: {
    '[attr.aria-describedby]': 'open() ? id : null',
    '(pointerenter)': 'enter($event)',
    '(pointerleave)': 'hide()',
    '(focusin)': 'show()',
    '(focusout)': 'hide()',
    '(keydown.escape)': 'hide()',
    '(pointerdown)': 'press($event)',
    '(pointerup)': 'release()',
    '(pointercancel)': 'release()',
    '(click)': 'tap($event)',
  },
  exportAs: 'frFullTextTip',
})
export class FullTextTip {
  /** Turns the tooltip on, so a text that only sometimes truncates (`[truncate]`) pays nothing while it wraps. */
  public readonly frFullTextTip = input(true, { transform: booleanAttribute });
  /** Whether the text is cut off now, kept current while the element resizes. */
  public readonly truncated = signal(false);
  protected readonly id = uniqueId('fr-full-text-tip');
  protected readonly open = signal(false);

  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly #overlay = inject(Overlay);
  /** The link or button this text sits in, which owns focus and the tap. */
  readonly #interactive = this.#element.closest('a, button');
  #ref: OverlayRef | undefined;
  #pressTimer: Subscription | undefined;

  public constructor() {
    this.#measureWhileOn();
    this.#takeTabStop();
    this.#followOwner();
  }

  protected enter(event: PointerEvent): void {
    if (event.pointerType !== 'touch') {
      this.show();
    }
  }

  protected press(event: PointerEvent): void {
    if (event.pointerType === 'touch' && this.#interactive !== null) {
      this.release();
      this.#pressTimer = timer(LONG_PRESS).subscribe(() => {
        this.show();
      });
    }
  }

  protected release(): void {
    this.#pressTimer?.unsubscribe();
    this.#pressTimer = undefined;
  }

  /** A touch tap on plain text toggles the tooltip; mouse and keyboard clicks do nothing. */
  protected tap(event: MouseEvent): void {
    const touch = event instanceof PointerEvent && event.pointerType === 'touch';

    if (!touch || this.#interactive !== null) {
      return;
    }

    if (this.open()) {
      this.hide();
    } else {
      this.show();
    }
  }

  protected show(): void {
    if (!this.frFullTextTip()) {
      return;
    }

    this.truncated.set(isTruncated(this.#element));
    const text = this.#element.textContent.trim();

    if (!this.truncated() || this.open() || text === '') {
      return;
    }

    this.#ref = this.#overlay.create({
      positionStrategy: this.#overlay.position().flexibleConnectedTo(this.#element).withPositions(POSITIONS),
      scrollStrategy: this.#overlay.scrollStrategies.close(),
    });
    const panel = this.#ref.attach(new ComponentPortal(FullTextTipPanel));
    panel.setInput('text', text);
    panel.setInput('id', this.id);
    this.open.set(true);
  }

  protected hide(): void {
    this.release();
    this.#ref?.dispose();
    this.#ref = undefined;
    this.open.set(false);
  }

  /**
   * Makes cut-off text a tab stop so a keyboard reaches it. Set by hand, not as a host binding, so it never clears a
   * tabindex the element's own template sets (a heading skip links focus).
   */
  #takeTabStop(): void {
    effect((onCleanup) => {
      if (this.truncated() && this.#interactive === null && !this.#element.hasAttribute('tabindex')) {
        this.#element.setAttribute('tabindex', '0');
        onCleanup(() => {
          this.#element.removeAttribute('tabindex');
        });
      }
    });
  }

  /** Watches the element's size while the tip is on, so the tab stop follows whether the text is cut. */
  #measureWhileOn(): void {
    const observer = new ResizeObserver(() => {
      this.truncated.set(isTruncated(this.#element));
    });

    effect((onCleanup) => {
      if (this.frFullTextTip()) {
        observer.observe(this.#element);
        onCleanup(() => {
          observer.unobserve(this.#element);
          this.truncated.set(false);
          this.hide();
        });
      }
    });
    inject(DestroyRef).onDestroy(() => {
      observer.disconnect();
      this.hide();
    });
  }

  /** Focus lands on the link or button, not on the text inside it, so its focus shows the tip. */
  #followOwner(): void {
    const owner = this.#interactive;

    const focus = (): void => {
      this.show();
    };

    const blur = (): void => {
      this.hide();
    };

    owner?.addEventListener('focusin', focus);
    owner?.addEventListener('focusout', blur);
    inject(DestroyRef).onDestroy(() => {
      owner?.removeEventListener('focusin', focus);
      owner?.removeEventListener('focusout', blur);
    });
  }
}
