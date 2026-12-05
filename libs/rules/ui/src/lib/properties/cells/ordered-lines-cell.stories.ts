import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { OrderedLinesCell } from './ordered-lines-cell.component';

type OrderedStory = StoryObj<OrderedLinesCell>;

const meta: Meta<OrderedLinesCell> = {
  title: 'Rules/Properties/Ordered lines',
  component: OrderedLinesCell,
  args: { value: { order: 1, lines: [{ key: 'rules.originPicker.versatile' }] } },
};

export default meta;

/** One line. */
export const One: OrderedStory = {};

/** Two lines, as a container's Bulk and why. */
export const Two: OrderedStory = {
  args: {
    value: {
      order: 2,
      lines: [{ key: 'rules.originPicker.versatile' }, { key: 'rules.slotPicker.replacedBy', params: { name: 'Foo' } }],
    },
  },
};
