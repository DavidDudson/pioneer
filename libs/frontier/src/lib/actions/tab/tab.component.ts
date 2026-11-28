import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';

import { RovingFocusItem } from '../../focus/roving-focus-item.directive';
import { Link, LinkAppearance, linkVariants } from '../link/link.component';
import type { LinkTarget } from '../link/link.component';
import { TABS_APPEARANCE, TabsAppearance } from '../tabs/tabs-appearance';
import { TABS_CONTEXT } from '../tabs/tabs-context';
import type { TabsContext } from '../tabs/tabs-context';

/**
 * One tab of `fr-tab-list`. Give it `to` for a section that is a route (router mode): a router link, marked
 * `aria-current="page"` while that route is shown. Give it `value` to switch a panel (panel mode): a `role="tab"`
 * button, `aria-selected` while `fr-tabs` holds its value, controlling the `fr-tab-panel` of the same value. Either way
 * it is underlined, or filled with the accent in a `segment` row, and while focus is outside the tabs the current
 * tab is their one Tab stop.
 */
@Component({
  selector: 'fr-tab',
  imports: [Link, NgTemplateOutlet],
  templateUrl: './tab.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  hostDirectives: [RovingFocusItem],
})
export class Tab {
  /** The route this tab shows, for router mode. */
  public readonly to = input<LinkTarget | undefined>(undefined);
  /** Only the `to` route itself is current, not the routes under it; for a tab whose route is the others' parent. */
  public readonly exact = input(false, { transform: booleanAttribute });
  /** The value `fr-tabs` holds while this tab is chosen, for panel mode. */
  public readonly value = input<string | undefined>(undefined);

  readonly #tabsAppearance = inject(TABS_APPEARANCE, { optional: true });
  readonly #tabs = inject(TABS_CONTEXT, { optional: true });
  protected readonly appearance = computed(() =>
    this.#tabsAppearance?.() === TabsAppearance.Segment ? LinkAppearance.Segment : LinkAppearance.Tab,
  );

  private readonly link = viewChild(Link);
  readonly #item = inject(RovingFocusItem, { self: true });

  /** Whether this tab's route is the one shown, or its value the chosen one. */
  public readonly current = computed(() => {
    const value = this.value();

    if (value !== undefined) {
      return this.#tabs?.value() === value;
    }

    return this.link()?.current() ?? false;
  });

  protected readonly buttonClasses = computed(() =>
    linkVariants({ appearance: this.appearance(), current: this.current() }),
  );
  protected readonly tabId = computed(() => this.#idOf((tabs, value) => tabs.tabId(value)));
  protected readonly panelId = computed(() => this.#idOf((tabs, value) => tabs.panelId(value)));

  public constructor() {
    this.#item.followSelected(this.current);
  }

  /** The tab's link or button element. */
  public target(): HTMLElement {
    return this.#item.target();
  }

  protected choose(): void {
    const value = this.value();

    if (value !== undefined) {
      this.#tabs?.select(value);
    }
  }

  #idOf(build: (tabs: TabsContext, value: string) => string): string | undefined {
    const value = this.value();
    const tabs = this.#tabs ?? undefined;

    return value === undefined || tabs === undefined ? undefined : build(tabs, value);
  }
}
