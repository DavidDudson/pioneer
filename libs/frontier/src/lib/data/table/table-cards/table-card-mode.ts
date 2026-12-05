import { DOCUMENT } from '@angular/common';
import { afterNextRender, computed, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import type { Signal } from '@angular/core';

import { isCardWidth } from './table-card';

/**
 * Whether the host element is narrower than the `md` container size, measured as its own width (never the
 * viewport), so a table in a narrow column on a desktop is a stack of cards too. Call it in an injection context.
 * Where nothing can be measured (no `ResizeObserver`, or before the first measurement) it stays `false`: a grid.
 */
export function injectCardMode(): Signal<boolean> {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const document = inject(DOCUMENT);
  const destroyRef = inject(DestroyRef);
  const width = signal<number | undefined>(undefined);

  afterNextRender(() => {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(() => {
      width.set(host.clientWidth);
    });

    width.set(host.clientWidth);
    observer.observe(host);
    destroyRef.onDestroy(() => {
      observer.disconnect();
    });
  });

  return computed(() => {
    const view = document.defaultView;

    const rootPx =
      view === null ? Number.NaN : Number(view.getComputedStyle(document.documentElement).fontSize.replace('px', ''));

    return isCardWidth(width(), rootPx);
  });
}
