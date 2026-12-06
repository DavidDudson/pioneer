import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { cva } from 'class-variance-authority';
import { PanelRightClose, PanelRightOpen, Search } from 'lucide';

import { Breadcrumbs } from '../../actions/breadcrumbs/breadcrumbs.component';
import { Button, ButtonVariant } from '../../actions/button/button.component';
import { Link } from '../../actions/link/link.component';
import { Icon } from '../../icon/icon.component';
import { Badge } from '../../text/badge/badge.component';
import { Text } from '../../text/text/text.component';
import { elevationVariants } from '../../tokens';
import { Box } from '../box/box.component';
import { HeaderCrumbs } from '../header-crumbs/header-crumbs';
import { ShellPanelState } from '../shell-panel/shell-panel-state';
import { ShellWidth } from '../shell-width/shell-width';
import { Stack } from '../stack/stack.component';

const headerClasses = cva(
  `sticky top-none z-sticky border-b pt-safe-top page-transition-header ${elevationVariants.flat}`,
)();

/** The search takes the row's width once open; until then it is out of the layout, behind its button. */
const searchVariants = cva('', {
  variants: { open: { true: 'min-w-none flex-1 *:block', false: 'hidden' } },
});

/**
 * The top bar of an `fr-shell`: a skip link to `mainId`, the brand (and an optional badge) at its start, the
 * breadcrumbs of the open page (`HeaderCrumbs`), a search slot (`frShellSearch`) and an actions slot
 * (`frShellActions`) at its end, then, once `panelAvailable`, a button that hides and shows the panel.
 * The search shows as an icon button until `searchOpen`. Open, it takes the row's width in place of the
 * breadcrumbs, and Escape or leaving it closes it. The bar is as wide as the open page (`ShellWidth`).
 * `heightChange` reports its height, which wraps on narrow screens.
 */
@Component({
  selector: 'header[fr-shell-header]',
  imports: [Badge, Box, Breadcrumbs, Button, Icon, Link, Stack, Text, TranslocoPipe],
  templateUrl: './shell-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses',
    '(keydown.escape)': 'escaped($event)',
    '(focusout)': 'searchBlurred($event)',
  },
})
export class ShellHeader {
  public readonly brand = input.required<string>();
  /** A short status beside the brand, already translated ("Pre-Alpha"). */
  public readonly badge = input<string | undefined>(undefined);
  /** The id of the element the skip link moves focus to. */
  public readonly mainId = input.required<string>();

  /** Whether a search is projected into `frShellSearch`: without one there is no button to open it. */
  public readonly searchAvailable = input(false);
  /** Whether the search is open: it replaces the breadcrumbs and takes the row's width. */
  public readonly searchOpen = model(false);

  /** Whether the page has a panel to show: without one the header has no button for it. */
  public readonly panelAvailable = input(false);
  /** Names the panel in the button's label, already translated ("Party"). */
  public readonly panelLabel = input('');

  /** The header's height in pixels, now and whenever it wraps. */
  public readonly heightChange = output<number>();

  protected readonly crumbs = inject(HeaderCrumbs);
  /** The open page's width. */
  protected readonly width = inject(ShellWidth).current;
  protected readonly panel = inject(ShellPanelState);
  protected readonly searchIcon = Search;
  protected readonly panelToggleIcon = computed(() => (this.panel.minimised() ? PanelRightOpen : PanelRightClose));
  protected readonly panelToggleKey = computed(() =>
    this.panel.minimised() ? 'frontier.shell.showPanel' : 'frontier.shell.hidePanel',
  );
  protected readonly ghost = ButtonVariant.Ghost;

  protected readonly hostClasses = headerClasses;
  protected readonly skipLinkClasses = cva(
    'sr-only focus-within:not-sr-only focus-within:block focus-within:px-md focus-within:py-sm',
  )();
  protected readonly brandClasses = cva('shrink-0')();
  protected readonly crumbsClasses = cva('min-w-none flex-1')();
  protected readonly searchClasses = computed(() => searchVariants({ open: this.searchOpen() }));
  protected readonly actionsClasses = cva('shrink-0')();

  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #destroyRef = inject(DestroyRef);
  readonly #injector = inject(Injector);
  private readonly searchSlot = viewChild.required<ElementRef<HTMLElement>>('searchSlot');
  private readonly searchButton = viewChild<ElementRef<HTMLElement>>('searchButton');

  protected openSearch(): void {
    this.searchOpen.set(true);
  }

  /** Escape closes the search and hands focus back to its button; leaving it closes it and leaves focus where it went. */
  protected closeSearch(returnFocus: boolean): void {
    if (!this.searchOpen()) {
      return;
    }

    this.searchOpen.set(false);

    if (returnFocus) {
      afterNextRender(
        () => {
          this.searchButton()?.nativeElement.querySelector('button')?.focus();
        },
        { injector: this.#injector },
      );
    }
  }

  protected escaped(event: Event): void {
    if (event.target instanceof Node && this.searchSlot().nativeElement.contains(event.target)) {
      this.closeSearch(true);
    }
  }

  protected searchBlurred(event: FocusEvent): void {
    const slot = this.searchSlot().nativeElement;
    const fromSearch = event.target instanceof Node && slot.contains(event.target);
    const toSearch = event.relatedTarget instanceof Node && slot.contains(event.relatedTarget);

    if (fromSearch && !toSearch) {
      this.closeSearch(false);
    }
  }

  public constructor() {
    effect(() => {
      if (!this.searchOpen()) {
        return;
      }

      // The box is hidden until it opens, and a hidden box cannot take focus.
      afterNextRender(
        () => {
          const slot = this.searchSlot().nativeElement;

          if (!slot.contains(document.activeElement)) {
            slot.querySelector('input')?.focus();
          }
        },
        { injector: this.#injector },
      );
    });
    afterNextRender(() => {
      const header = this.#host.nativeElement;

      const publish = (): void => {
        this.heightChange.emit(header.offsetHeight);
      };

      publish();
      const observer = new ResizeObserver(publish);
      observer.observe(header);
      this.#destroyRef.onDestroy(() => {
        observer.disconnect();
      });
    });
  }
}
