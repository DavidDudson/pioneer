import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { BoostsCell } from './boosts-cell.component';

type BoostsStory = StoryObj<BoostsCell>;

const meta: Meta<BoostsCell> = {
  title: 'Rules/Properties/Boosts',
  component: BoostsCell,
  args: { value: [['dex'], ['str', 'dex', 'con', 'int', 'wis', 'cha']] },
};

export default meta;

/** A fixed boost and a free one. */
export const Ancestry: BoostsStory = {};

/** A choice between two attributes. */
export const Choice: BoostsStory = { args: { value: [['int', 'wis']] } };
