/**
 * Takes focus back to what had it when a sheet's surface opened. `scope` is the surface's host: focus that is inside
 * it, or lost to the body, once the surface closes goes back to the opener; focus the page has moved elsewhere stays.
 */
export class FocusReturn {
  readonly #document: Document;
  readonly #scope: HTMLElement;
  #opener: HTMLElement | undefined;

  public constructor(document: Document, scope: HTMLElement) {
    this.#document = document;
    this.#scope = scope;
  }

  public remember(): void {
    const active = this.#document.activeElement;

    if (active instanceof HTMLElement && !this.#scope.contains(active)) {
      this.#opener = active;
    }
  }

  /** Remembers the opener as the surface opens, and gives focus back as it closes. */
  public track(open: boolean): void {
    if (open) {
      this.remember();
    } else {
      this.restore();
    }
  }

  public restore(): void {
    const opener = this.#opener;
    this.#opener = undefined;
    const active = this.#document.activeElement;
    const focusLost = active === this.#document.body || this.#scope.contains(active);

    if (opener !== undefined && focusLost) {
      opener.focus();
    }
  }
}
