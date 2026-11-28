import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { Natural } from '../roll-stage/roll-presentation';
import { NaturalBurst } from './natural-burst.component';

type NaturalBurstStory = StoryObj<NaturalBurst>;

const meta: Meta<NaturalBurst> = {
  title: 'Dice/Natural burst',
  component: NaturalBurst,
  args: { natural: Natural.High },
};

export default meta;

/** A natural 20: a gold wash and frame that fade. */
export const High: NaturalBurstStory = {};

/** A natural 1: a red wash and frame that fade while they shake. */
export const Low: NaturalBurstStory = { args: { natural: Natural.Low } };
