import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

import { TabList } from '../actions/tab-list/tab-list.component';
import { TabPanel } from '../actions/tab-panel/tab-panel.component';
import { Tab } from '../actions/tab/tab.component';
import { TabsAppearance, TabsOrientation } from '../actions/tabs/tabs-appearance';
import { Tabs } from '../actions/tabs/tabs.component';

/** Router mode, where each tab is a route, or panel mode, where each tab (its `to` the value) controls a panel. */
export type TabsHostMode = 'panel' | 'router';

/** One tab in a `TabsHost`; in panel mode `to` is the tab's value. */
export interface TabsHostTab {
  readonly label: string;
  readonly to: string;
  readonly exact?: boolean;
}

/** `fr-tabs` filled with `fr-tab-list`, `fr-tab`s and, in panel mode, `fr-tab-panel`s, the way a feature fills it. */
@Component({
  selector: 'fr-tabs-host',
  imports: [Tab, TabList, TabPanel, Tabs],
  templateUrl: './tabs-host.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsHost {
  public readonly mode = input<TabsHostMode>('router');
  /** The chosen tab's value, in panel mode. */
  public readonly chosen = model<string | undefined>(undefined);
  public readonly label = input.required<string>();
  public readonly tabs = input.required<ReadonlyArray<TabsHostTab>>();
  public readonly appearance = input<TabsAppearance>(TabsAppearance.Underline);
  public readonly centered = input(false);
  public readonly orientation = input<TabsOrientation>(TabsOrientation.Horizontal);
}
