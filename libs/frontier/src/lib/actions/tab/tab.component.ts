import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import type { Params } from '@angular/router';

import { RovingFocusItem } from '../../focus/roving-focus-item.directive';
import { Link, LinkAppearance, linkVariants } from '../link/link.component';
import type { LinkTarget } from '../link/link.component';
import { TABS_APPEARANCE, TabsAppearance } from '../tabs/tabs-appearance';
import { TABS_CONTEXT } from '../tabs/tabs-context';
import type { TabsContext } from '../tabs/tabs-context';

/** One tab of `fr-tab-list`: a router link with `to`, or a `role="tab"` button with `value` that controls the `fr-tab-panel` of the same value. */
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
  /** Query parameters added to the `to` route's URL: tabs that are one page in different states. */
  public readonly queryParams = input<Params | undefined>(undefined);
  /** Marks this tab current or not, in place of the route match; for tabs that differ only in `queryParams`. */
  public readonly selected = input<boolean | undefined>(undefined);
  /** The tab's link was followed. */
  public readonly followed = output();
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
    effect(() => {
      if (this.value() !== undefined && this.#tabs === null) {
        throw new Error('fr-tab with a value needs an fr-tabs around its fr-tab-list');
      }

      if (this.value() !== undefined && this.to() !== undefined) {
        throw new Error('fr-tab takes a value or a route to, not both');
      }
    });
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
