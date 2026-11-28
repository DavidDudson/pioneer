import { moduleMetadata } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { Text } from '@pioneer/frontier';

import { Natural } from '../roll-stage/roll-presentation';
import { RollToast } from './roll-toast.component';

type RollToastStory = StoryObj<RollToast>;

const meta: Meta<RollToast> = {
  title: 'Dice/Roll toast',
  component: RollToast,
  decorators: [moduleMetadata({ imports: [Text] })],
  args: { open: true },
  render: (args) => ({
    props: args,
    template: `<pio-roll-toast [open]="open" [natural]="natural"><fr-text>16</fr-text></pio-roll-toast>`,
  }),
};

export default meta;

/** The roll result toast, bottom centre. */
export const Open: RollToastStory = {};

/** Only the empty status region is left in the page. */
export const Closed: RollToastStory = { args: { open: false } };

/** A natural 20: a gold edge, popped in. */
export const NaturalTwenty: RollToastStory = { args: { natural: Natural.High } };

/** A natural 1: a red edge, popped in. */
export const NaturalOne: RollToastStory = { args: { natural: Natural.Low } };
