import { argsToTemplate } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import type { TableColumn } from '../table/table-features';
import { tableSchema } from '../table/table-schema';
import { ViewOptions } from './view-options.component';

interface Member {
  readonly name: string;
  readonly ancestry: string;
  readonly className: string;
  readonly level: number;
}

type ViewOptionsStory = StoryObj<ViewOptions<Member>>;

const SampleMessage = {
  Name: 'frontier.table.sample.name',
  Ancestry: 'frontier.table.sample.ancestry',
  Class: 'frontier.table.sample.class',
  Level: 'frontier.table.sample.level',
  Identity: 'frontier.table.sample.groupIdentity',
  Play: 'frontier.table.sample.groupPlay',
} as const;

const GROUPED: ReadonlyArray<TableColumn<Member>> = tableSchema<Member>()
  .addText({ id: 'name', header: SampleMessage.Name, value: (member) => member.name, group: SampleMessage.Identity })
  .addText({
    id: 'ancestry',
    header: SampleMessage.Ancestry,
    value: (member) => member.ancestry,
    hideable: true,
    group: SampleMessage.Identity,
  })
  .addText({
    id: 'className',
    header: SampleMessage.Class,
    value: (member) => member.className,
    hideable: true,
    group: SampleMessage.Play,
  })
  .addText({
    id: 'level',
    header: SampleMessage.Level,
    value: (member) => member.level,
    defaultHidden: true,
    group: SampleMessage.Play,
  })
  .build();

function numbered(count: number): ReadonlyArray<TableColumn<Member>> {
  const schema = tableSchema<Member>().addText({
    id: 'name',
    header: SampleMessage.Name,
    value: (member) => member.name,
  });

  for (let index = 1; index < count; index += 1) {
    schema.addText({ id: `c${index}`, header: `Column ${index}`, value: (member) => member.name, hideable: true });
  }

  return schema.build();
}

/**
 * The toolbar's column control: toggles to show and hide, up and down to order, *Show all* and *Reset*. A dropdown
 * from `lg` up, a drawer below it. Bind `[(visible)]` to the table's `[(visibleColumns)]`.
 */
const meta: Meta<ViewOptions<Member>> = {
  title: 'Data/ViewOptions',
  component: ViewOptions,
  argTypes: { columns: { control: false } },
  args: { columns: GROUPED },
  render: (args) => ({ props: args, template: `<fr-view-options ${argsToTemplate(args)} />` }),
};

export default meta;

/** Columns in two groups. Name is locked on; Level starts hidden. */
export const Grouped: ViewOptionsStory = {};

/** A choice made earlier: the columns shown, in the order shown. */
export const Ordered: ViewOptionsStory = { args: { visible: ['level', 'name', 'className'] } };

/** `showDensity` adds the *Density* switch. */
export const WithDensity: ViewOptionsStory = { args: { showDensity: true } };

/** Saved column sets: one press shows exactly those columns. `presetsEditable` lets the user save and remove them. */
export const Presets: ViewOptionsStory = {
  args: {
    presetsEditable: true,
    presets: [
      { name: 'Brief', columns: ['name', 'className'] },
      { name: 'Everything', columns: ['name', 'ancestry', 'className', 'level'] },
    ],
  },
};

/** From eleven columns the toggles get a search. */
export const Searchable: ViewOptionsStory = { args: { columns: numbered(12) } };
