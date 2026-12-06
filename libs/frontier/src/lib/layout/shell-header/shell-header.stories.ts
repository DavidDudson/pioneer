import { argsToTemplate, moduleMetadata } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, userEvent, within } from 'storybook/test';

import { Text } from '../../text/text/text.component';
import { HeaderCrumbs } from '../header-crumbs/header-crumbs';
import { ShellPanelState } from '../shell-panel/shell-panel-state';
import { ShellWidth } from '../shell-width/shell-width';
import { ShellHeader } from './shell-header.component';

type ShellHeaderStory = StoryObj<ShellHeader>;

const meta: Meta<ShellHeader> = {
  title: 'Layout/Shell header',
  component: ShellHeader,
  decorators: [moduleMetadata({ imports: [Text], providers: [HeaderCrumbs, ShellPanelState, ShellWidth] })],
  args: { brand: 'Pioneer', badge: 'Pre-Alpha', mainId: 'main' },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: `
      <header fr-shell-header ${argsToTemplate(args)}>
        <fr-text frShellSearch>Search goes here</fr-text>
        <fr-text frShellActions>Account</fr-text>
      </header>
    `,
  }),
};

export default meta;

export const Default: ShellHeaderStory = {};

/** The search takes the row in place of the breadcrumbs once open. */
export const SearchOpen: ShellHeaderStory = { args: { searchAvailable: true, searchOpen: true } };

/** The panel button names what it does next, and flips when pressed. */
export const WithPanel: ShellHeaderStory = {
  args: { panelAvailable: true, panelLabel: 'Party' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Hide Party' }));
    await expect(canvas.getByRole('button', { name: 'Show Party' })).toBeVisible();
    // The choice is kept in localStorage, which every story of the run shares: restore it, or the shell panel stories
    // That follow read the panel as minimised.
    await userEvent.click(canvas.getByRole('button', { name: 'Show Party' }));
    await expect(canvas.getByRole('button', { name: 'Hide Party' })).toBeVisible();
  },
};
