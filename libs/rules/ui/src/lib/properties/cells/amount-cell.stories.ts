import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { AmountCell } from './amount-cell.component';

type AmountStory = StoryObj<AmountCell>;

const meta: Meta<AmountCell> = {
  title: 'Rules/Properties/Amount',
  component: AmountCell,
  args: { value: { key: 'rules.originPicker.hitPointsValue', value: 8 } },
};

export default meta;

/** Hit points. */
export const HitPoints: AmountStory = {};

/** A speed in feet. */
export const Speed: AmountStory = { args: { value: { key: 'rules.originPicker.speedValue', value: 25 } } };
