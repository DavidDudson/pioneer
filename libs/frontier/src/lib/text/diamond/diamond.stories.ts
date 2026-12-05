import { moduleMetadata } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { Stack } from '../../layout/stack/stack.component';
import { BadgeTone } from '../badge/badge.component';
import { Diamond } from './diamond.component';

type DiamondStory = StoryObj<Diamond>;

const meta: Meta<Diamond> = {
  title: 'Text/Diamond',
  component: Diamond,
  decorators: [moduleMetadata({ imports: [Stack] })],
  argTypes: { tone: { control: 'inline-radio', options: Object.values(BadgeTone) } },
  args: { tone: BadgeTone.Neutral },
  render: (args) => ({ props: args, template: '<fr-diamond [tone]="tone">T</fr-diamond>' }),
};

export default meta;

export const Default: DiamondStory = {};

/** Every tone. Switch theme and mode in the toolbar to check contrast. */
export const Tones: DiamondStory = {
  render: () => ({
    props: { tones: Object.values(BadgeTone) },
    template:
      '<fr-stack><fr-stack horizontalFrom="sm">@for (tone of tones; track tone) {<fr-diamond [tone]="tone">E</fr-diamond>}</fr-stack></fr-stack>',
  }),
};
