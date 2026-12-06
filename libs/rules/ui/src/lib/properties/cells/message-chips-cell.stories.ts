import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { MessageChipsCell } from './message-chips-cell.component';

type MessageChipsStory = StoryObj<MessageChipsCell>;

const meta: Meta<MessageChipsCell> = {
  title: 'Rules/Properties/Message chips',
  component: MessageChipsCell,
  args: { value: [{ key: 'rules.originPicker.versatile' }] },
};

export default meta;

/** A message with no parameters. */
export const Plain: MessageChipsStory = {};

/** Words that need no translating next to a message that takes a count. */
export const Mixed: MessageChipsStory = {
  args: {
    value: [
      { key: 'rules.messageLine.words', params: { text: 'Arcana' } },
      { key: 'rules.classPicker.additionalSkills', params: { count: 2 } },
    ],
  },
};
