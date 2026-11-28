import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import type { Signal } from '@angular/core';
import { cva } from 'class-variance-authority';

import { RovingFocus } from '../../focus/roving-focus.directive';
import { RovingOrientation } from '../../focus/roving-keys';
import { Tab } from '../tab/tab.component';
import { TABS_APPEARANCE, TabsAppearance, TabsOrientation } from '../tabs/tabs-appearance';

// Scrolls sideways when the tabs do not fit. A column has nothing to scroll, so its rule goes at the end edge.
const listVariants = cva('block overflow-x-auto', {
  variants: {
    appearance: { underline: 'border-line-subtle', segment: '' },
    orientation: { horizontal: '', vertical: 'overflow-x-visible' },
  },
  compoundVariants: [
    { appearance: 'underline', orientation: 'horizontal', class: 'border-b' },
    { appearance: 'underline', orientation: 'vertical', class: 'border-e' },
  ],
});

// The padding leaves room for the focus ring, which the scrolling region would otherwise clip.
// A centred row takes auto margins, not `justify-center`, which would push its first tabs out of reach of the scroll.
const rowVariants = cva('flex', {
  variants: {
    appearance: {
      underline: 'gap-2xs p-2xs',
      segment: 'w-fit gap-3xs border border-line-default bg-surface-base p-3xs',
    },
    centered: { true: 'mx-auto w-fit', false: '' },
    orientation: { horizontal: '', vertical: 'flex-col' },
  },
});

/** What the list is to assistive tech. */
const ListRole = {
  /** Router mode: links to routes, so a labelled navigation landmark. */
  Navigation: 'navigation',
  /** Panel mode: tabs that each control a panel. */
  Tablist: 'tablist',
} as const;

/**
 * The row of `fr-tab`s inside `fr-tabs`. It is one Tab stop: arrow keys, Home and End move between tabs (Up and Down
 * when `orientation="vertical"`), Enter or Space chooses one. With `to` tabs it is a labelled `<nav>`-like landmark;
 * with `value` tabs it is a `tablist`. On a narrow screen it scrolls sideways, an explicit overflow region, and keeps
 * the current tab in view. See `fr-tabs` for both modes.
 */
@Component({
  selector: 'fr-tab-list',
  templateUrl: './tab-list.component.html',
  providers: [{ provide: TABS_APPEARANCE, useFactory: (): Signal<TabsAppearance> => inject(TabList).appearance }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'role()',
    '[attr.aria-label]': 'label()',
    '[attr.aria-orientation]': 'ariaOrientation()',
    '[class]': 'listClasses()',
  },
  // The group's arrow keys follow its orientation: `orientation` is the roving focus's own input.
  hostDirectives: [{ directive: RovingFocus, inputs: ['frRovingFocus: orientation', 'rovingWrap'] }],
})
export class TabList {
  /** Names the list, already translated. */
  public readonly label = input.required<string>();

  /** `underline` (the default) or `segment`, the look of `fr-segmented`: for tabs that switch between a few sections of one page. */
  public readonly appearance = input<TabsAppearance>(TabsAppearance.Underline);
  /** Puts the row in the middle of the page rather than at its start. */
  public readonly centered = input(false, { transform: booleanAttribute });

  readonly #roving = inject(RovingFocus, { self: true });
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** `horizontal` (the default) or `vertical`: a column. */
  protected readonly orientation = computed(() =>
    this.#roving.orientation() === RovingOrientation.Vertical ? TabsOrientation.Vertical : TabsOrientation.Horizontal,
  );

  private readonly tabs = contentChildren(Tab, { descendants: true });

  protected readonly role = computed(() =>
    this.tabs().some((tab) => tab.to() !== undefined) ? ListRole.Navigation : ListRole.Tablist,
  );
  protected readonly ariaOrientation = computed(() =>
    this.role() === ListRole.Tablist ? this.orientation() : undefined,
  );
  protected readonly listClasses = computed(() =>
    listVariants({ appearance: this.appearance(), orientation: this.orientation() }),
  );
  protected readonly rowClasses = computed(() =>
    rowVariants({ appearance: this.appearance(), centered: this.centered(), orientation: this.orientation() }),
  );

  public constructor() {
    afterRenderEffect({
      read: () => {
        const current = this.tabs().find((tab) => tab.current());

        if (current !== undefined) {
          revealInline(this.#host, current.target());
        }
      },
    });
  }
}

/**
 * Scrolls `region` sideways until `element` is inside it. Not `scrollIntoView`, which would also scroll the page
 * back up to the tabs after a navigation further down.
 */
function revealInline(region: HTMLElement, element: HTMLElement): void {
  const bounds = region.getBoundingClientRect();
  const rect = element.getBoundingClientRect();

  if (rect.left < bounds.left) {
    region.scrollBy({ left: rect.left - bounds.left });
  } else if (rect.right > bounds.right) {
    region.scrollBy({ left: rect.right - bounds.right });
  }
}
