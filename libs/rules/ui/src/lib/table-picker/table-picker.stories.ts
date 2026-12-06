import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { RichText } from '@pioneer/rules/sdk';
import { expect, waitFor, within } from 'storybook/test';

import type { DeityPickerRow } from '../deity-picker/deity-picker-row';
import { DEITY_PICKER_COLUMNS, DEITY_PROPERTIES } from '../properties/deity-properties';
import { deityRow } from '../testing/deity-picker-fixtures';
import { TablePicker } from './table-picker.component';

type DeityTableStory = StoryObj<TablePicker<DeityPickerRow>>;

const LONG_LIST = 300;

const DEITIES: ReadonlyArray<DeityPickerRow> = [
  deityRow({
    id: '',
    name: 'No deity',
    sanctification: undefined,
    fonts: [],
    domains: [],
    favoredWeapons: [],
    skills: [],
    description: RichText.parse([]),
    sources: [],
  }),
  deityRow({ id: 'sarenrae', name: 'Sarenrae', domains: ['fire', 'healing', 'sun', 'truth'] }),
  deityRow({
    id: 'zon-kuthon',
    name: 'Zon-Kuthon',
    sanctification: { modal: 'can', what: ['unholy'] },
    fonts: ['harm'],
    domains: ['darkness', 'pain'],
    favoredWeapons: ['Spiked chain'],
    skills: ['Intimidation'],
  }),
  deityRow({
    id: 'kalistrade',
    name: 'Prophecies of Kalistrade',
    sanctification: undefined,
    fonts: [],
    domains: [],
    favoredWeapons: [],
    skills: ['Society'],
    disabledReason: 'A cleric needs a deity with a divine font',
  }),
];

const meta: Meta<TablePicker<DeityPickerRow>> = {
  title: 'Rules/Table picker',
  component: TablePicker,
  argTypes: {
    rows: { control: false },
    properties: { control: false },
    columns: { control: false },
    value: { control: false },
    typedRow: { control: false },
    committed: { action: 'committed' },
    cancelled: { action: 'cancelled' },
  },
  args: {
    rows: DEITIES,
    properties: DEITY_PROPERTIES,
    columns: DEITY_PICKER_COLUMNS,
    ariaLabel: 'Deity',
    disabled: false,
    loading: false,
    openOnInit: true,
  },
  parameters: { layout: 'padded' },
};

export default meta;

/** Opens straight to the table. A row the character can't take stays in it and says why. */
export const DisabledWithReason: DeityTableStory = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => {
      await expect(canvas.getByRole('grid')).toBeVisible();
    });
    await expect(canvas.getAllByText('A cleric needs a deity with a divine font')).toHaveLength(1);
  },
};

/** A row already picked is marked. */
export const Picked: DeityTableStory = { args: { value: 'sarenrae' } };

/** Fewer columns: the picker shows the properties it is asked for, in that order. */
export const SomeColumns: DeityTableStory = { args: { columns: ['name', 'domains'] } };

/** The content is still loading: skeleton rows, not the empty state. */
export const Loading: DeityTableStory = { args: { rows: [], loading: true } };

/** The slot offers nothing. */
export const Empty: DeityTableStory = { args: { rows: [] } };

/** A field that is always on the page does not open by itself. */
export const Closed: DeityTableStory = { args: { openOnInit: false } };

/** A few hundred rows: only the ones in view are rendered. */
export const LongList: DeityTableStory = {
  args: {
    rows: Array.from({ length: LONG_LIST }, (_entry, index) =>
      deityRow({ id: `deity-${index}`, name: `Deity ${index + 1}` }),
    ),
  },
};
