/** Widths a docked drawer can have, as the classes that set them; measured, never restated in rem. */
export const WIDTH_PROBE_CLASSES = {
  narrow: 'w-drawer-narrow',
  default: 'w-drawer-default',
  wide: 'w-drawer-wide',
} as const;

/** The `lg` container size, below which the drawer is a full-screen overlay. `w-lg` would be the spacing token. */
const LG_PROBE_CLASS = 'w-drawer-overlay';

/** The width in px a utility class gives an element, read from an off-screen probe so the token stays in the CSS. */
export function measureClass(document: Document, widthClass: string): number {
  const probe = document.createElement('div');
  probe.classList.add('invisible', 'fixed', widthClass);
  document.body.append(probe);
  const { width } = probe.getBoundingClientRect();
  probe.remove();

  return width;
}

export function measureLg(document: Document): number {
  return measureClass(document, LG_PROBE_CLASS);
}

/** `element`, or the nearest ancestor that takes room when it is a `display: contents` wrapper, which has no width. */
function roomOf(element: Element): Element {
  const view = element.ownerDocument.defaultView;
  let room = element;

  while (view?.getComputedStyle(room).display === 'contents' && room.parentElement !== null) {
    room = room.parentElement;
  }

  return room;
}

/**
 * Calls `onChange` with whether `container` is narrower than `lgPx`, now and on every resize. The container's width is
 * what counts, not the viewport's: the drawer's own width beside the page says nothing about the room the page has.
 * Returns a function that stops watching.
 */
export function watchNarrow(container: Element, lgPx: number, onChange: (narrow: boolean) => void): () => void {
  const observer = new ResizeObserver((entries) => {
    const width = entries.at(-1)?.contentRect.width;

    if (width !== undefined) {
      onChange(width < lgPx);
    }
  });

  observer.observe(roomOf(container));

  return () => {
    observer.disconnect();
  };
}
