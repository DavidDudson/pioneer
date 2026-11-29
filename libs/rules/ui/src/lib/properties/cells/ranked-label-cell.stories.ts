import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { RankedLabelCell } from './ranked-label-cell.component';

type RankedLabelStory = StoryObj<RankedLabelCell>;

const meta: Meta<RankedLabelCell> = {
  title: 'Rules/Properties/Ranked label',
  component: RankedLabelCell,
  args: { value: { key: 'rules.facet.featCategory.class', order: 1 } },
};

export default meta;

/** A value of a closed set, shown as its words. */
export const Single: RankedLabelStory = {};
