import { ChangeDetectionStrategy, Component, inject, model } from '@angular/core';

import { uniqueId } from '../../ids';
import { TABS_CONTEXT } from './tabs-context';
import type { TabsContext } from './tabs-context';

/**
 * Tabs: one set of `fr-tabs`, `fr-tab-list`, `fr-tab` and `fr-tab-panel`, in one of two modes.
 *
 * **Panel mode** switches what one page shows. The `fr-tab-list` is a `role="tablist"` of `role="tab"` buttons (each
 * `value`), the chosen one `aria-selected` and `aria-controls` its `fr-tab-panel`, which is a `role="tabpanel"`
 * `aria-labelledby` its tab. `[(value)]` is the chosen tab. Give every tab a panel; put the panel's content in an
 * `<ng-template frTabBody>` and it is built when its tab is first chosen, then kept.
 *
 * ```html
 * <fr-tabs [(value)]="kind">
 *   <fr-tab-list [label]="'actions.kinds' | transloco">
 *     <fr-tab value="strikes">{{ 'actions.strikes' | transloco }}</fr-tab>
 *     <fr-tab value="spells">{{ 'actions.spells' | transloco }}</fr-tab>
 *   </fr-tab-list>
 *   <fr-tab-panel value="strikes"><ng-template frTabBody>…</ng-template></fr-tab-panel>
 *   <fr-tab-panel value="spells"><ng-template frTabBody>…</ng-template></fr-tab-panel>
 * </fr-tabs>
 * ```
 *
 * **Router mode** is for sections that are routes: each `fr-tab` takes `to`, the URL says which one is shown, and the
 * list is a labelled navigation landmark of links marked `aria-current="page"`, not ARIA tabs. There are no panels; the
 * routed section renders in the `router-outlet` after `fr-tabs`.
 *
 * ```html
 * <fr-tabs>
 *   <fr-tab-list [label]="'sheet.sections' | transloco">
 *     <fr-tab to="overview" exact>{{ 'sheet.overview' | transloco }}</fr-tab>
 *     <fr-tab to="feats">{{ 'sheet.feats' | transloco }}</fr-tab>
 *   </fr-tab-list>
 * </fr-tabs>
 * <router-outlet />
 * ```
 */
@Component({
  selector: 'fr-tabs',
  templateUrl: './tabs.component.html',
  providers: [{ provide: TABS_CONTEXT, useFactory: (): TabsContext => inject(Tabs) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Tabs implements TabsContext {
  /** The value of the chosen tab, in panel mode. */
  public readonly value = model<string | undefined>(undefined);

  readonly #base = uniqueId('fr-tabs');

  public select(value: string): void {
    this.value.set(value);
  }

  public tabId(value: string): string {
    return `${this.#base}-tab-${encodeURIComponent(value)}`;
  }

  public panelId(value: string): string {
    return `${this.#base}-panel-${encodeURIComponent(value)}`;
  }
}
