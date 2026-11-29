import { argsToTemplate } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { FilterBar } from './filter-bar.component';
import { FilterKind, FilterOperator } from './filter-bar.types';
import type { FilterCondition, FilterField } from './filter-bar.types';

type FilterBarStory = StoryObj<FilterBar>;

const SOURCE_COUNT = 120;

const FIELDS: ReadonlyArray<FilterField> = [
  {
    id: 'rarity',
    label: 'Rarity',
    kind: FilterKind.Set,
    options: [
      { value: 'common', label: 'Common', count: 812 },
      { value: 'uncommon', label: 'Uncommon', count: 240 },
      { value: 'rare', label: 'Rare', count: 61 },
      { value: 'unique', label: 'Unique', count: 9 },
    ],
  },
  {
    id: 'traits',
    label: 'Trait',
    kind: FilterKind.Set,
    options: ['Fire', 'Cold', 'Divine', 'Arcane', 'Healing', 'Mental'].map((label) => ({
      value: label.toLowerCase(),
      label,
    })),
  },
  { id: 'level', label: 'Level', kind: FilterKind.Range, group: 'Details' },
  {
    id: 'holder',
    label: 'Holder',
    kind: FilterKind.EntityRef,
    group: 'Details',
    options: [
      { value: 'kyra', label: 'Kyra' },
      { value: 'mordred', label: 'Mordred' },
    ],
  },
  { id: 'name', label: 'Name', kind: FilterKind.Text, group: 'Details' },
  { id: 'released', label: 'Released', kind: FilterKind.Date, group: 'Details' },
  {
    id: 'source',
    label: 'Source',
    kind: FilterKind.Set,
    group: 'Origin',
    options: Array.from({ length: SOURCE_COUNT }, (_entry, index) => ({
      value: `source-${index + 1}`,
      label: `Source ${index + 1}`,
      count: SOURCE_COUNT - index,
    })),
  },
  {
    id: 'consumable',
    label: 'Consumable',
    kind: FilterKind.Flag,
    group: 'Details',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ],
  },
];

const APPLIED: ReadonlyArray<FilterCondition> = [
  { field: 'rarity', operator: FilterOperator.IsAnyOf, values: ['uncommon', 'rare'] },
  { field: 'level', operator: FilterOperator.Between, values: ['3', '5'] },
  { field: 'traits', operator: FilterOperator.IsNot, values: ['fire'] },
];

/**
 * Narrows a list with filter chips `[property][operator][value][x]`. *Add filter* opens a searchable property menu,
 * grouped by each field's `group`; picking one makes a draft chip and opens its value editor in place, by the kind of
 * the field. The operator is a menu on the chip. There is no Apply: the filter appears with its first value and
 * follows every change. Press a chip to change it, its cross to remove it, or Backspace on it. `/` opens *Add filter*.
 * Below `lg` the chips stay as read-only removable chips, and *Filters* opens a drawer with a row per filter. Wraps,
 * never scrolls sideways.
 */
const meta: Meta<FilterBar> = {
  title: 'Controls/Filter Bar',
  component: FilterBar,
  argTypes: { fields: { control: false }, value: { control: false } },
  args: { fields: FIELDS, value: [] },
  render: (args) => ({
    props: args,
    template: `<fr-filter-bar ${argsToTemplate(args)} />`,
  }),
};

export default meta;

export const Empty: FilterBarStory = {};

/** Set, range, flag, text and date filters; a range with an open end reads "from 3" or "up to 5". */
export const WithFilters: FilterBarStory = { args: { value: APPLIED } };

/** A reference to another record: picked like a set, and `is empty` keeps the rows that point at none. */
export const EntityRefIsEmpty: FilterBarStory = {
  args: { value: [{ field: 'holder', operator: FilterOperator.IsEmpty, values: [] }] },
};

/** Below `lg` the chips only show and remove; *Filters* opens the drawer, where each filter is a row. */
export const Phone: FilterBarStory = {
  args: { value: APPLIED },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
