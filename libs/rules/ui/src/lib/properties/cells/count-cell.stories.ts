import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { CountCell } from './count-cell.component';

type CountStory = StoryObj<CountCell>;

const meta: Meta<CountCell> = {
  title: 'Rules/Properties/Count',
  component: CountCell,
  args: { value: { used: 1, max: 2, label: 'Hands used' } },
};

export default meta;

/** One of two hands. */
export const Partial: CountStory = {};

/** All the room used. */
export const Full: CountStory = { args: { value: { used: 2, max: 2, label: 'Hands used' } } };
