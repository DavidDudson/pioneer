import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { DataCellAlign, DataCellDensity, DataCellRole, dataCellVariants, DataCellWidth } from './data-cell.variants';

interface DataCellArgs {
  readonly role: DataCellRole;
  readonly density: DataCellDensity;
  readonly width: DataCellWidth;
  readonly align: DataCellAlign;
}

type DataCellStory = StoryObj<DataCellArgs>;

/** The one cell a table, a picker and a card mode share. The story shows its classes on a bare cell. */
const meta: Meta<DataCellArgs> = {
  title: 'Data/Data cell',
  argTypes: {
    role: { control: 'inline-radio', options: Object.values(DataCellRole) },
    density: { control: 'inline-radio', options: Object.values(DataCellDensity) },
    width: { control: 'inline-radio', options: Object.values(DataCellWidth) },
    align: { control: 'inline-radio', options: Object.values(DataCellAlign) },
  },
  args: {
    role: DataCellRole.Body,
    density: DataCellDensity.Comfortable,
    width: DataCellWidth.Md,
    align: DataCellAlign.Start,
  },
  render: (args) => ({
    props: { classes: dataCellVariants(args) },
    template: '<div [class]="classes">Valeros</div>',
  }),
};

export default meta;

export const Body: DataCellStory = {};

export const Header: DataCellStory = { args: { role: DataCellRole.Header } };

export const Compact: DataCellStory = { args: { density: DataCellDensity.Compact } };

export const Numeric: DataCellStory = { args: { align: DataCellAlign.End, width: DataCellWidth.Sm } };
