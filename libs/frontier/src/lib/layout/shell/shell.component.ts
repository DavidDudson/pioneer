import { ChangeDetectionStrategy, Component, computed, inject, input, model, signal } from '@angular/core';
import { cva } from 'class-variance-authority';

import { elevationVariants } from '../../tokens';
import { Box } from '../box/box.component';
import { ShellHeader } from '../shell-header/shell-header.component';
import { ShellPanelState } from '../shell-panel/shell-panel-state';
import { ShellPanel } from '../shell-panel/shell-panel.component';
import { ShellWidth } from '../shell-width/shell-width';

const shellClasses = cva('flex min-h-dvh flex-col bg-surface-canvas pr-safe-right pl-safe-left')();

/** The query container for the body row; the row inside it is the flexbox, as an element cannot query its own size. */
const bodyClasses = cva('@container flex flex-1 flex-col')();
const bodyRowClasses = cva('flex flex-1 flex-col @lg:flex-row')();

const contentClasses = cva('min-w-none flex-1 focus:outline-hidden')();
const footerClasses = cva(`border-t pb-safe-bottom ${elevationVariants.flat}`)();

/** The id of the shell's `<main>`, which its skip link moves focus to. There is one shell per page. */
const MAIN_ID = 'fr-main';

/**
 * App chrome, assembled from `fr-shell-header` (the brand, the breadcrumbs of the open page shown by its
 * `fr-page-header`, a search slot `frShellSearch` and an actions slot `frShellActions`, and the skip link),
 * routed content in the page's only `<main>`, an `fr-shell-panel` beside it (slot `frShellPanel`) and a footer
 * (`frShellFooter`). The header and the footer are as wide as the open page (`ShellWidth`), so the brand and the
 * actions sit at the edges of its content.
 * Pads for notches and home indicators (needs `viewport-fit=cover`).
 * The panel shows once the page sets `panelAvailable`; a button in the header minimises and restores it, and the
 * choice is kept in this browser (`ShellPanelState`, one per shell).
 * The shell sets the header's measured height on itself as a token, which a sticky rail sits below.
 */
@Component({
  selector: 'fr-shell',
  imports: [Box, ShellHeader, ShellPanel],
  templateUrl: './shell.component.html',
  providers: [ShellPanelState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses',
    '[style.--fr-size-shell-header]': 'headerHeight()',
    '[style.--fr-size-rail-height]': 'railHeight()',
  },
})
export class Shell {
  public readonly brand = input.required<string>();
  /** A short status beside the brand, already translated ("Pre-Alpha"). */
  public readonly badge = input<string | undefined>(undefined);

  /** Whether a search is projected into `frShellSearch`: without one there is no button to open it. */
  public readonly searchAvailable = input(false);
  /** Whether the search is open: it replaces the breadcrumbs and takes the row's width. */
  public readonly searchOpen = model(false);

  /** Whether the page has a panel to show: without one the slot is empty and the header has no button for it. */
  public readonly panelAvailable = input(false);
  /** Names the panel in its landmark and in the header button, already translated ("Party"). */
  public readonly panelLabel = input('');

  /** The open page's width, which the footer takes (the header reads it itself). */
  protected readonly width = inject(ShellWidth).current;

  protected readonly hostClasses = shellClasses;
  protected readonly mainId = MAIN_ID;
  protected readonly footerClasses = footerClasses;
  protected readonly bodyClasses = bodyClasses;
  protected readonly bodyRowClasses = bodyRowClasses;
  // Focused only by the skip link, as the starting point for the next Tab: the page itself draws no outline.
  protected readonly contentClasses = contentClasses;

  readonly #measured = signal<number | undefined>(undefined);
  /** The tokens the shell sets on itself from its header's measured height, which wraps on narrow screens. */
  protected readonly headerHeight = computed(() => {
    const height = this.#measured();

    return height === undefined ? undefined : `${height}px`;
  });
  protected readonly railHeight = computed(() => {
    const height = this.#measured();

    return height === undefined ? undefined : `calc(100dvh - ${height}px)`;
  });

  protected measured(height: number): void {
    this.#measured.set(height);
  }
}
