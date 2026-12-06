import { argsToTemplate, moduleMetadata } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, within } from 'storybook/test';

import { Text } from '../../text/text/text.component';
import { ShellPanelState } from './shell-panel-state';
import { ShellPanel } from './shell-panel.component';

type ShellPanelStory = StoryObj<ShellPanel>;

const meta: Meta<ShellPanel> = {
  title: 'Layout/Shell panel',
  component: ShellPanel,
  decorators: [moduleMetadata({ imports: [Text], providers: [ShellPanelState] })],
  args: { available: true, label: 'Party' },
  render: (args) => ({
    props: args,
    template: `<aside fr-shell-panel ${argsToTemplate(args)}><fr-text>Party avatars</fr-text></aside>`,
  }),
};

export default meta;

/** A labelled landmark; stuck beside the page from `lg`, a bar along the bottom below it. */
export const Default: ShellPanelStory = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('complementary', { name: 'Party' })).toBeVisible();
  },
};

/** With no panel to show it takes no space. */
export const Unavailable: ShellPanelStory = { args: { available: false } };
