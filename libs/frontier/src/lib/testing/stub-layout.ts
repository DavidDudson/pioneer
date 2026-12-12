import { onTestFinished } from 'vitest';

/** Puts `value` on `target[key]` for the rest of the test, then puts back what was there. */
function override(target: HTMLElement | typeof globalThis, key: string, descriptor: PropertyDescriptor): void {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { configurable: true, ...descriptor });
  onTestFinished(() => {
    if (original === undefined) {
      Reflect.deleteProperty(target, key);
    } else {
      Object.defineProperty(target, key, original);
    }
  });
}

interface ElementLayout {
  /** What every element reports as its `offsetHeight`. */
  readonly offsetHeight: number;
  /** What every element reports as its bounding box size. */
  readonly width: number;
  readonly height: number;
}

/**
 * Gives every element a size for the rest of the test. jsdom lays nothing out, and a virtualizer measures what it
 * renders, so a spec states the size it wants.
 */
export function stubElementLayout({ offsetHeight, width, height }: ElementLayout): void {
  override(HTMLElement.prototype, 'offsetHeight', { get: () => offsetHeight });
  override(HTMLElement.prototype, 'getBoundingClientRect', {
    value: (): DOMRect => DOMRect.fromRect({ width, height }),
    writable: true,
  });
}

/**
 * Takes the window's scroll position for the rest of the test: it starts at the top, `scrollTo` does nothing, and the
 * returned function moves the page to a position and tells listeners, as scrolling would.
 */
export function stubPageScroll(): (top: number) => void {
  let top = 0;
  override(globalThis, 'scrollY', { get: () => top });
  override(globalThis, 'scrollTo', { value: (): void => undefined, writable: true });

  return (next) => {
    top = next;
    globalThis.dispatchEvent(new Event('scroll'));
  };
}
