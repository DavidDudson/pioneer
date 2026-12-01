import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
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
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { cva } from 'class-variance-authority';

import { uniqueId } from '../../ids';
import { leaveMotion } from '../../tokens';
import { FocusReturn } from '../sheet/focus-return';
import { Sheet } from '../sheet/sheet.component';
import { showDialog } from '../sheet/show-dialog';
import { hostVariants, panelVariants } from './drawer-classes';
import { measureLg, watchNarrow } from './drawer-overlay';
import { DRAWER_OPEN, DRAWER_PARAM } from './drawer-query';
import { DrawerResize } from './drawer-resize.directive';
import { WIDTH_LABELS } from './drawer-width';
import { persistedWidth } from './drawer-width-store';

const handleClasses = cva(
  'hidden w-sm shrink-0 cursor-col-resize border-s border-line-subtle hover:border-accent-solid focus-visible:focus-ring @lg:block',
)();

/**
 * A right-hand panel docked beside the page's content. Open, it takes its width from the row and the content
 * narrows and reflows to make room; it never covers anything, and the page stays interactive: focus is not trapped.
 * Docked it is an `<aside>`, a complementary landmark named by its title. Below the `lg` container size of the row it
 * sits in (ADR-0065) it is instead a full-screen modal `<dialog>`: focus is trapped, Escape closes it and the page
 * behind is inert. It is the one modal Pioneer allows. Crossing `lg` while
 * open switches between the two without closing.
 *
 * `open` is mirrored in a query parameter (`param`, `drawer` unless renamed), so a reload or a shared link keeps the
 * drawer as it was. Opening moves focus to the title; closing, by the close button or by Escape while focus is
 * inside, returns it to what had focus when the drawer opened. The panel's scroll position is kept across closing. The width is stepped by arrow keys, Home and End on the
 * resize handle, or dragged, and is remembered in this browser.
 *
 * Project the content (a `router-outlet` or anything else). Put it inside `fr-page`, after the body.
 *
 * ```html
 * <fr-page>
 *   <fr-page-header [title]="'spells.title' | transloco" />
 *   <fr-page-body>…</fr-page-body>
 *   <fr-drawer [(open)]="detailOpen" [title]="spell.name">
 *     <router-outlet name="detail" />
 *   </fr-drawer>
 * </fr-page>
 * ```
 */
@Component({
  selector: 'fr-drawer',
  imports: [DrawerResize, NgTemplateOutlet, Sheet, TranslocoPipe],
  templateUrl: './drawer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '(keydown.escape)': 'closeFromKeyboard($event)',
  },
})
export class Drawer {
  /** Shown in the header and naming the landmark, already translated. */
  public readonly title = input.required<string>();
  public readonly open = model(false);
  /** The query parameter that carries `open`; rename it when a page holds more than one drawer. */
  public readonly param = input(DRAWER_PARAM);

  protected readonly handleClasses = handleClasses;
  /** Each mode has its own, since the docked panel may still be fading out as the modal appears. */
  protected readonly dialogTitleId = uniqueId('fr-drawer-dialog-title');
  protected readonly asideTitleId = uniqueId('fr-drawer-aside-title');

  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly sheet = viewChild(Sheet);
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private readonly aside = viewChild<ElementRef<HTMLElement>>('aside');
  private readonly focusReturn = new FocusReturn(this.document, this.host.nativeElement);

  public readonly width = persistedWidth();
  /** Whether the row the drawer sits in is below `lg`, so the drawer is a full-screen modal. */
  protected readonly overlay = signal(false);
  protected readonly widthLabel = computed(() => WIDTH_LABELS[this.width()]);
  protected readonly hostClasses = computed(() =>
    hostVariants({ open: this.open(), overlay: this.overlay(), width: this.width() }),
  );
  protected readonly panelClasses = computed(() => panelVariants({ overlay: this.overlay(), width: this.width() }));
  protected readonly leaveClasses = computed(() => (this.overlay() ? '' : leaveMotion));

  private readonly queryParams = toSignal(this.route.queryParamMap);
  private readonly queryOpen = computed(() => this.queryParams()?.get(this.param()) === DRAWER_OPEN);
  private urlSeen = false;
  private titleFocused = true;
  private stopWatching: (() => void) | undefined;
  private shown: HTMLElement | undefined;
  /** How far the panel was scrolled, kept across closing so the content is where the reader left it. */
  private scrollTop = 0;

  public constructor() {
    this.destroyRef.onDestroy(() => {
      this.stopWatching?.();
    });
    // The address bar is the source of truth for a reload or a shared link.
    // At first only an open address counts: a closed one cannot override a drawer the page opened.
    effect(() => {
      const fromUrl = this.queryOpen();
      untracked(() => {
        const applies = fromUrl || this.urlSeen;
        this.urlSeen = true;

        if (applies && this.open() !== fromUrl) {
          this.open.set(fromUrl);
        }
      });
    });
    effect(() => {
      const open = this.open();
      untracked(() => {
        // oxlint-disable-next-line promise/prefer-await-to-then -- an effect cannot await; writeAddress handles its own errors
        this.writeAddress(open).catch(() => undefined);
        this.moveFocus(open);
      });
    });
    // Runs once the panel exists and again when the mode swaps it between `<aside>` and `<dialog>`.
    effect(() => {
      const panel = this.dialog()?.nativeElement ?? this.aside()?.nativeElement;
      untracked(() => {
        this.showPanel(panel);
      });
    });
  }

  public close(): void {
    this.open.set(false);
  }

  protected rememberScroll(event: Event): void {
    if (event.target instanceof HTMLElement) {
      this.scrollTop = event.target.scrollTop;
    }
  }

  /** Escape in a modal drawer would only close the dialog; close the drawer, so the address and focus follow. */
  protected cancelFromDialog(event: Event): void {
    event.preventDefault();
    this.close();
  }

  /** Escape closes the drawer only while focus is inside it, so it never steals the key from the page. */
  protected closeFromKeyboard(event: Event): void {
    if (this.open() && !event.defaultPrevented) {
      event.preventDefault();
      this.close();
    }
  }

  /** Keeps the query parameter as `open` says, leaving every other parameter alone. */
  private async writeAddress(open: boolean): Promise<void> {
    if (open === this.queryOpen()) {
      return;
    }

    try {
      await this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { [this.param()]: open ? DRAWER_OPEN : undefined },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    } catch {
      // A navigation that is cancelled leaves the address as it was.
    }
  }

  /** Takes note of a panel that is new, or that replaced the other mode's. */
  private showPanel(panel: HTMLElement | undefined): void {
    if (panel === undefined) {
      this.shown = undefined;

      return;
    }

    if (this.shown === panel) {
      return;
    }

    const previous = this.shown;
    this.shown = panel;
    this.present(panel, previous);
  }

  /** Shows a new `<dialog>` as a modal, starts watching the row and hands the title focus where it is due. */
  private present(panel: HTMLElement, previous: HTMLElement | undefined): void {
    if (panel instanceof HTMLDialogElement) {
      showDialog(panel);
    }

    this.watchContainer();

    if (this.takesTitleFocus(previous)) {
      this.titleFocused = true;
      // Not yet: the host's own classes (`hidden` until it opens) apply after this effect, and a browser does not focus
      // What is still display: none. jsdom, which lays nothing out, does.
      afterNextRender(
        () => {
          this.sheet()?.focusTitle();
        },
        { injector: this.injector },
      );
    }

    if (this.scrollTop > 0) {
      const { scrollTop } = this;
      afterNextRender(
        () => {
          panel.scrollTop = scrollTop;
        },
        { injector: this.injector },
      );
    }
  }

  /** The title is focused on open, and again after a swap that took focus with the panel it replaced. */
  private takesTitleFocus(previous: HTMLElement | undefined): boolean {
    const { activeElement } = this.document;
    const swapped = previous !== undefined;
    const focusDropped = swapped && (activeElement === this.document.body || previous.contains(activeElement));

    return !this.titleFocused || focusDropped;
  }

  /** Starts watching the row's width once the host is in the page; the first reading arrives before the next paint. */
  private watchContainer(): void {
    const container = this.host.nativeElement.parentElement;

    if (this.stopWatching === undefined && container !== null) {
      this.stopWatching = watchNarrow(container, measureLg(this.document), (narrow) => {
        this.overlay.set(narrow);
      });
    }
  }

  /** On open focus goes to the title; on close it goes back to what had it when the drawer opened. */
  private moveFocus(open: boolean): void {
    this.focusReturn.track(open);

    if (open) {
      // The title takes focus once the panel is shown, in showPanel.
      this.titleFocused = false;
    }
  }
}
