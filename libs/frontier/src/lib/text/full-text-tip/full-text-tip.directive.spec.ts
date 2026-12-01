import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { FullTextTip, isTruncated } from './full-text-tip.directive';

@Component({
  selector: 'fr-tip-host',
  imports: [FullTextTip],
  templateUrl: './full-text-tip.directive.spec.html',
})
class TipHost {
  protected readonly text = 'A long description that does not fit';
}

function size(element: HTMLElement, box: { scrollWidth: number; clientWidth: number }): void {
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: box.scrollWidth });
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: box.clientWidth });
}

async function render(box: { scrollWidth: number; clientWidth: number }): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(TipHost);
  // SAFETY: a component's host element is an HTMLElement under the DOM test environment; nativeElement is typed any.
  const span = (fixture.nativeElement as HTMLElement).querySelector('span');

  if (span === null) {
    throw new TypeError('no span rendered');
  }

  size(span, box);
  await fixture.whenStable();

  return span;
}

describe(FullTextTip, () => {
  it('tells a cut-off element from one that fits', () => {
    const el = document.createElement('span');
    size(el, { scrollWidth: 200, clientWidth: 100 });
    expect(isTruncated(el)).toBe(true);
    size(el, { scrollWidth: 100, clientWidth: 100 });
    expect(isTruncated(el)).toBe(false);
  });

  it('shows the visible text as a tooltip on focus while it is cut off', async () => {
    const span = await render({ scrollWidth: 200, clientWidth: 100 });
    span.dispatchEvent(new FocusEvent('focusin'));

    await vi.waitFor(() => {
      expect(document.querySelector('[role="tooltip"]')?.textContent.trim()).toBe(span.textContent.trim());
    });

    expect(span.getAttribute('aria-describedby')).toBe(document.querySelector('[role="tooltip"]')?.id);
    span.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('shows nothing while the text fits', async () => {
    const span = await render({ scrollWidth: 100, clientWidth: 100 });
    span.dispatchEvent(new FocusEvent('focusin'));
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('opens on a touch tap and closes on the next', async () => {
    const span = await render({ scrollWidth: 200, clientWidth: 100 });

    const tap = (): void => {
      span.dispatchEvent(new PointerEvent('click', { pointerType: 'touch', bubbles: true }));
    };

    tap();

    expect(document.querySelector('[role="tooltip"]')).not.toBeNull();

    tap();

    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('ignores a mouse click', async () => {
    const span = await render({ scrollWidth: 200, clientWidth: 100 });
    span.click();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });
});
