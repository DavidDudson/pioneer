import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { FilterKind, FilterOperator } from './filter-bar.types';
import { FilterDrawerRow } from './filter-drawer-row.component';

type FilterDrawerRowStory = StoryObj<FilterDrawerRow>;

/**
 * One filter in the phone Filters drawer: its property, an operator switch and the value editor. Every change fires
 * `changed` with the whole filter, so there is no Apply.
 */
const meta: Meta<FilterDrawerRow> = {
  title: 'Controls/Filter Drawer Row',
  component: FilterDrawerRow,
  argTypes: { changed: { action: 'changed' }, removed: { action: 'removed' } },
  args: {
    field: {
      id: 'rarity',
      label: 'Rarity',
      kind: FilterKind.Set,
      options: [
        { value: 'common', label: 'Common', count: 812 },
        { value: 'rare', label: 'Rare', count: 61 },
      ],
    },
    condition: { field: 'rarity', operator: FilterOperator.Is, values: ['rare'] },
  },
  parameters: { layout: 'padded' },
};

export default meta;

export const Set: FilterDrawerRowStory = {};

export const Range: FilterDrawerRowStory = {
  args: {
    field: { id: 'level', label: 'Level', kind: FilterKind.Range },
    condition: { field: 'level', operator: FilterOperator.Between, values: ['3', '5'] },
  },
};
