import { moduleMetadata } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { TextInput } from '../../controls/text-input/text-input.component';
import { Field } from '../field/field.component';
import { Label } from '../field/label/label.component';
import { FieldGroup } from './field-group.component';

type FieldGroupStory = StoryObj<FieldGroup>;

/** Fields in a form: the group owns the gap between them. */
const meta: Meta<FieldGroup> = {
  title: 'Forms/Field Group',
  component: FieldGroup,
  decorators: [moduleMetadata({ imports: [Field, Label, TextInput] })],
  render: () => ({
    template: `
      <fr-field-group>
        <fr-field><fr-label>Name</fr-label><fr-text-input /></fr-field>
        <fr-field><fr-label>Ancestry</fr-label><fr-text-input /></fr-field>
        <fr-field><fr-label>Class</fr-label><fr-text-input /></fr-field>
      </fr-field-group>
    `,
  }),
};

export default meta;

export const Default: FieldGroupStory = {};
