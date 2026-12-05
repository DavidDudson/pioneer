import { argsToTemplate } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, within } from 'storybook/test';

import { TableViewKey } from '../table-view/table-view-keys';
import { ViewTabs } from './view-tabs.component';

type ViewTabsStory = StoryObj<ViewTabs>;

/** A table's saved views as tabs; `editable` adds a name box to save the table's view and removes the current one. */
const meta: Meta<ViewTabs> = {
  title: 'Data/ViewTabs',
  component: ViewTabs,
  args: {
    views: [
      {
        name: 'Casters',
        params: {
          [TableViewKey.Columns]: 'name,lvl',
          [TableViewKey.Sort]: '-lvl',
          [TableViewKey.Facets]: 'class:wizard',
        },
      },
      { name: 'Newest', params: { [TableViewKey.Sort]: '-lvl' } },
    ],
  },
  render: (args) => ({ props: args, template: `<fr-view-tabs ${argsToTemplate(args)} />` }),
};

export default meta;

export const Default: ViewTabsStory = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: 'Casters' })).toBeVisible();
  },
};

/** The address shows the view, so its tab is current. */
export const Current: ViewTabsStory = {
  args: { current: 'Casters' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: 'Casters' })).toHaveAttribute('aria-current', 'page');
  },
};

/** The user can save the table's view under a name, and remove the current one. */
export const Editable: ViewTabsStory = {
  args: { editable: true, current: 'Newest', savedNames: ['Casters', 'Newest'] },
};

/** No views yet: only the box to save the first. */
export const NoViews: ViewTabsStory = { args: { views: [], editable: true } };
