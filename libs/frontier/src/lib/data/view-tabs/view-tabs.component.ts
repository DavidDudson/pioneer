import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import type { Params } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { X } from 'lucide';

import { Button, ButtonVariant } from '../../actions/button/button.component';
import { TabList } from '../../actions/tab-list/tab-list.component';
import { Tab } from '../../actions/tab/tab.component';
import { Tabs } from '../../actions/tabs/tabs.component';
import { TextInput } from '../../controls/text-input/text-input.component';
import { Icon } from '../../icon/icon.component';
import { Stack } from '../../layout/stack/stack.component';

const ViewTabsMessage = {
  Label: 'frontier.viewTabs.label',
  Name: 'frontier.viewTabs.name',
  Save: 'frontier.viewTabs.save',
} as const;

/** What the account keeps by default: the most saved views per table, and the longest name. */
const DEFAULT_MAX_VIEWS = 20;
const DEFAULT_MAX_NAME = 60;

/** One tab: a saved view's name and the params (`c`, `s`, `f`) of the link to it. */
export interface ViewTab {
  readonly name: string;
  readonly params: Params;
}

/**
 * The saved views of a table as tabs, above the toolbar. Each tab is a link to the same page with the view's `c`,
 * `s` and `f`, so a copied tab address is the shared link of that view (ADR-0068); `current` marks the one the
 * address shows. `editable` adds a name box that saves what the table shows as a view (`(saved)`) and, while a view
 * is current, a button that removes it (`(removed)`). Keep them with `injectTableView`: `views`, `currentView`,
 * `saveView`, `useView` and `removeView`.
 */
@Component({
  selector: 'fr-view-tabs',
  imports: [Button, Icon, Stack, Tab, TabList, Tabs, TextInput, TranslocoPipe],
  templateUrl: './view-tabs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewTabs {
  public readonly views = input.required<ReadonlyArray<ViewTab>>();
  /** The name of the view the address shows, if any. */
  public readonly current = input<string | undefined>(undefined);
  /** The names of everything saved for the table, views and presets, which share the limit and replace each other. */
  public readonly savedNames = input<ReadonlyArray<string>>([]);
  /** Lets the user save the table's view under a name and remove the current one. */
  public readonly editable = input(false, { transform: booleanAttribute });
  /** The most saved things the account keeps; saving a new name is off once the list is this long. */
  public readonly maxViews = input(DEFAULT_MAX_VIEWS);
  /** The longest name the account keeps. */
  public readonly maxNameLength = input(DEFAULT_MAX_NAME);

  /** A tab was pressed: the view's name. The router follows its link. */
  public readonly used = output<string>();
  public readonly saved = output<string>();
  public readonly removed = output<string>();

  protected readonly Message = ViewTabsMessage;
  protected readonly ButtonVariant = ButtonVariant;
  protected readonly removeIcon = X;
  protected readonly name = signal('');
  protected readonly canSave = computed(() => {
    const name = this.name().trim();

    return (
      name !== '' &&
      name.length <= this.maxNameLength() &&
      (this.savedNames().includes(name) || this.savedNames().length < this.maxViews())
    );
  });

  protected save(): void {
    if (this.canSave()) {
      this.saved.emit(this.name().trim());
      this.name.set('');
    }
  }
}
