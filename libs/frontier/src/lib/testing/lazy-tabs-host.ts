import { ChangeDetectionStrategy, Component, model } from '@angular/core';

import { TabList } from '../actions/tab-list/tab-list.component';
import { TabBody } from '../actions/tab-panel/tab-body.directive';
import { TabPanel } from '../actions/tab-panel/tab-panel.component';
import { Tab } from '../actions/tab/tab.component';
import { Tabs } from '../actions/tabs/tabs.component';

/** Two tabs whose panels hold an `frTabBody` template, for the lazy build. */
@Component({
  selector: 'fr-lazy-tabs-host',
  imports: [Tab, TabBody, TabList, TabPanel, Tabs],
  templateUrl: './lazy-tabs-host.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LazyTabsHost {
  protected readonly labels = { list: 'Kinds', first: 'First', second: 'Second', plain: 'Plain' };
  public readonly chosen = model<string | undefined>('first');
}
