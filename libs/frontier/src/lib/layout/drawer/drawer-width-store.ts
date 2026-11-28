import { DOCUMENT } from '@angular/common';
import { effect, inject, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';

import type { DrawerWidth } from './drawer-width';
import { DrawerWidth as Widths, WIDTHS } from './drawer-width';

const STORAGE_KEY = 'fr-drawer-width';

function isWidth(value: string | null | undefined): value is DrawerWidth {
  return WIDTHS.some((width) => width === value);
}

export function openStorage(document: Document): Storage | undefined {
  try {
    return document.defaultView?.localStorage;
  } catch {
    return undefined;
  }
}

function readWidth(storage: Storage | undefined): DrawerWidth {
  try {
    const stored = storage?.getItem(STORAGE_KEY);

    return isWidth(stored) ? stored : Widths.Default;
  } catch {
    return Widths.Default;
  }
}

function writeWidth(storage: Storage | undefined, width: DrawerWidth): void {
  try {
    storage?.setItem(STORAGE_KEY, width);
  } catch {
    // Storage full or blocked: the width still applies for this session.
  }
}

/** A width signal that starts from the width remembered in this browser and remembers every change. Needs an injection context. */
export function persistedWidth(): WritableSignal<DrawerWidth> {
  const storage = openStorage(inject(DOCUMENT));
  const width = signal<DrawerWidth>(readWidth(storage));

  effect(() => {
    writeWidth(storage, width());
  });

  return width;
}
