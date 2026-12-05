import { onTestFinished, vi } from 'vitest';

/** Neither `<dialog>` methods nor `ResizeObserver` exist in jsdom: record the first and let a test drive the second. */
export const dialog = { calls: new Array<string>() };

const LG_PX = 896;
const NARROW_PX = 320;
const DEFAULT_PX = 448;
const WIDE_PX = 640;

/** The probe classes the drawer measures and the px they resolve to at the default font size. */
const PROBE_WIDTHS: ReadonlyArray<readonly [string, number]> = [
  ['w-drawer-overlay', LG_PX],
  ['w-drawer-narrow', NARROW_PX],
  ['w-drawer-default', DEFAULT_PX],
  ['w-drawer-wide', WIDE_PX],
];

export interface ObservedResize {
  resize: (width: number) => void;
  target: Element | undefined;
}

export const observed: ObservedResize = {
  resize: () => undefined,
  target: undefined,
};

export function fakeBrowser(): void {
  dialog.calls = [];
  /** Every observer made, since the drawer's is not always the last: other components watch their own size too. */
  const notifiers: Array<(entries: Array<unknown>) => void> = [];
  observed.resize = (width: number): void => {
    for (const notify of notifiers) {
      notify([{ contentRect: { width } }]);
    }
  };

  const define = (name: string, open: boolean): void => {
    Object.defineProperty(HTMLDialogElement.prototype, name, {
      configurable: true,
      value(this: HTMLDialogElement): void {
        dialog.calls.push(name);
        this.toggleAttribute('open', open);
      },
    });
  };

  define('show', true);
  define('showModal', true);
  define('close', false);
  // Widths come from the token classes, measured on a probe: give each probe the width its class stands for.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function probeRect(this: HTMLElement) {
    const width = PROBE_WIDTHS.find(([name]) => this.classList.contains(name))?.[1] ?? 0;

    return new DOMRect(0, 0, width, 0);
  });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public readonly observe = vi.fn<(target: Element) => void>((target) => {
        observed.target = target;
      });
      public readonly unobserve = vi.fn<(target: Element) => void>();
      public readonly disconnect = vi.fn<() => void>();
      public constructor(notify: (entries: Array<unknown>) => void) {
        notifiers.push(notify);
      }
    },
  );
  onTestFinished(() => {
    vi.unstubAllGlobals();

    for (const name of ['show', 'showModal', 'close']) {
      Reflect.deleteProperty(HTMLDialogElement.prototype, name);
    }
  });
}
