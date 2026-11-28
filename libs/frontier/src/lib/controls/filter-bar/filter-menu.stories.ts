import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { FilterKind } from './filter-bar.types';
import type { FilterField } from './filter-bar.types';
import { FilterMenu } from './filter-menu.component';

type FilterMenuStory = StoryObj<FilterMenu>;

const FIELDS: ReadonlyArray<FilterField> = [
  { id: 'rarity', label: 'Rarity', kind: FilterKind.Set },
  { id: 'level', label: 'Level', kind: FilterKind.Range, group: 'Details' },
  { id: 'name', label: 'Name', kind: FilterKind.Text, group: 'Details' },
  { id: 'released', label: 'Released', kind: FilterKind.Date, group: 'Details' },
  { id: 'source', label: 'Source', kind: FilterKind.Set, group: 'Origin' },
];

/**
 * The property list of *Add filter*: a search over the fields, listed under their `group` headings, ungrouped fields
 * first. Arrow keys move through the fields. `fr-filter-bar` shows it in a dropdown, and in the phone drawer.
 */
const meta: Meta<FilterMenu> = {
  title: 'Controls/Filter Menu',
  component: FilterMenu,
  argTypes: { picked: { action: 'picked' } },
  args: { fields: FIELDS },
};

export default meta;

export const Grouped: FilterMenuStory = {};

export const Ungrouped: FilterMenuStory = {
  args: {
    fields: [
      { id: 'rarity', label: 'Rarity', kind: FilterKind.Set },
      { id: 'level', label: 'Level', kind: FilterKind.Range },
      { id: 'name', label: 'Name', kind: FilterKind.Text },
    ],
  },
};
