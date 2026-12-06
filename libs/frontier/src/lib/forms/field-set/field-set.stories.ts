import { argsToTemplate, moduleMetadata } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { TextInput } from '../../controls/text-input/text-input.component';
import { Field } from '../field/field.component';
import { Label } from '../field/label/label.component';
import { FieldSet } from './field-set.component';

type FieldSetStory = StoryObj<FieldSet>;

/** Related fields under one legend. The only place a `fieldset` is rendered. */
const meta: Meta<FieldSet> = {
  title: 'Forms/Field Set',
  component: FieldSet,
  decorators: [moduleMetadata({ imports: [Field, Label, TextInput] })],
  args: { legend: 'Identity', legendHidden: false },
  render: (args) => ({
    props: args,
    template: `
      <fr-field-set ${argsToTemplate(args)}>
        <fr-field><fr-label>Name</fr-label><fr-text-input /></fr-field>
        <fr-field><fr-label>Pronouns</fr-label><fr-text-input /></fr-field>
      </fr-field-set>
    `,
  }),
};

export default meta;

export const Default: FieldSetStory = {};

export const HiddenLegend: FieldSetStory = { args: { legendHidden: true } };
