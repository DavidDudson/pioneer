import { computed, Injectable, signal } from '@angular/core';
import type { Signal } from '@angular/core';

/**
 * How the roll toast opens the roll log without knowing where it lives. The page that holds a log registers how to open
 * it; the toast offers its button only while one is registered. Root-provided, since the stage is mounted above the page.
 */
@Injectable({ providedIn: 'root' })
export class RollLogLauncher {
  readonly #opener = signal<(() => void) | undefined>(undefined);

  /** Whether a roll log is on the page, so the toast has something to open. */
  public readonly available: Signal<boolean> = computed(() => this.#opener() !== undefined);

  /** Registers how to open the log; returns what undoes it, for when the page goes. */
  public register(open: () => void): () => void {
    this.#opener.set(open);

    return () => {
      if (this.#opener() === open) {
        this.#opener.set(undefined);
      }
    };
  }

  /** Opens the log, when there is one. */
  public open(): void {
    this.#opener()?.();
  }
}
