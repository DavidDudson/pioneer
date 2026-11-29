import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';

import { openStorage } from '../../open-storage';

const STORAGE_KEY = 'fr-shell-panel-minimised';
const MINIMISED = 'true';

/** Whether the user minimised the shell's panel in this browser. Unreadable storage reads as not minimised. */
function readMinimised(document: Document): boolean {
  try {
    return openStorage(document)?.getItem(STORAGE_KEY) === MINIMISED;
  } catch {
    return false;
  }
}

function writeMinimised(document: Document, minimised: boolean): void {
  try {
    const storage = openStorage(document);

    if (minimised) {
      storage?.setItem(STORAGE_KEY, MINIMISED);
    } else {
      storage?.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage full or blocked: the choice still applies for this session.
  }
}

/**
 * Whether the shell's panel is hidden, shared by the header's toggle and the panel itself. `fr-shell` provides it, so
 * each shell has its own; the choice is kept in this browser.
 */
@Injectable()
export class ShellPanelState {
  readonly #document = inject(DOCUMENT);
  readonly #minimised = signal(readMinimised(this.#document));

  public readonly minimised = this.#minimised.asReadonly();
  /** The key of the toggle's label: what pressing it does. */
  public readonly toggleKey = computed(() =>
    this.#minimised() ? 'frontier.shell.showPanel' : 'frontier.shell.hidePanel',
  );

  public toggle(): void {
    const minimised = !this.#minimised();
    this.#minimised.set(minimised);
    writeMinimised(this.#document, minimised);
  }
}
