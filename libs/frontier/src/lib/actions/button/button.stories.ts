import { argsToTemplate } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { Plus } from 'lucide';

import { Icon } from '../../icon/icon.component';
import { Stack } from '../../layout/stack/stack.component';
import { Size } from '../../tokens';
import { Button, ButtonType, ButtonVariant, CueFill, CueTone } from './button.component';

interface ButtonStoryArgs extends Button {
  readonly label: string;
}

type ButtonStory = StoryObj<ButtonStoryArgs>;

const meta: Meta<ButtonStoryArgs> = {
  title: 'Actions/Button',
  component: Button,
  argTypes: {
    cueTone: { control: 'inline-radio', options: Object.values(CueTone) },
    cueFill: { control: 'inline-radio', options: Object.values(CueFill) },
    variant: { control: 'select', options: Object.values(ButtonVariant) },
    size: { control: 'inline-radio', options: Object.values(Size) },
    type: { control: 'inline-radio', options: Object.values(ButtonType) },
    pressed: { action: 'pressed' },
  },
  args: {
    label: 'Start session',
    variant: ButtonVariant.Secondary,
    size: Size.Md,
    disabled: false,
    busy: false,
  },
  render: ({ label, ...args }) => ({
    props: args,
    template: `<fr-button ${argsToTemplate(args)}>${label}</fr-button>`,
  }),
};

export default meta;

export const Primary: ButtonStory = { args: { variant: ButtonVariant.Primary } };

export const Secondary: ButtonStory = {};

export const Ghost: ButtonStory = { args: { variant: ButtonVariant.Ghost } };
export const Menu: ButtonStory = { args: { variant: ButtonVariant.Menu, size: 'sm' } };

export const Danger: ButtonStory = {
  args: { variant: ButtonVariant.Danger, label: 'Delete character' },
};

/** A text value button: the formula or modifier is the label, in one colour on a muted background. */
export const OutlineSubtle: ButtonStory = {
  args: { variant: ButtonVariant.OutlineSubtle, label: '5d5 + 10' },
};

export const Inline: ButtonStory = { args: { variant: ButtonVariant.Inline, label: 'Valeros' } };
export const Field: ButtonStory = { args: { variant: ButtonVariant.Field, label: 'Valeros' } };

export const Disabled: ButtonStory = { args: { variant: ButtonVariant.Primary, disabled: true } };

export const Busy: ButtonStory = { args: { variant: ButtonVariant.Primary, busy: true } };

/** The look behind `fr-toggle-button`: filled with the accent when pressed. Features use that component. */
export const ToggleOn: ButtonStory = {
  args: { variant: ButtonVariant.Toggle, label: 'Flat-footed', toggled: true },
};

export const ToggleOff: ButtonStory = {
  args: { variant: ButtonVariant.Toggle, label: 'Flat-footed', toggled: false },
};

export const Sizes: ButtonStory = {
  render: () => ({
    template: `
      <fr-stack direction="horizontal" align="center" gap="sm">
        <fr-button size="xs">Extra small</fr-button>
        <fr-button size="sm">Small</fr-button>
        <fr-button size="md">Medium</fr-button>
        <fr-button size="lg">Large</fr-button>
      </fr-stack>
    `,
    moduleMetadata: { imports: [Stack] },
  }),
};

export const WithIcon: ButtonStory = {
  render: () => ({
    props: { plus: Plus },
    template: `<fr-button variant="primary"><fr-icon [icon]="plus" />New character</fr-button>`,
    moduleMetadata: { imports: [Icon] },
  }),
};

export const IconOnly: ButtonStory = {
  render: () => ({
    props: { plus: Plus },
    template: `<fr-button variant="ghost" iconOnly ariaLabel="New character"><fr-icon [icon]="plus" /></fr-button>`,
    moduleMetadata: { imports: [Icon] },
  }),
};

/** A cue button with no cue: the neutral default. */
export const Cue: ButtonStory = { args: { variant: ButtonVariant.Cue, label: '+10' } };

export const CuePositiveText: ButtonStory = {
  args: { variant: ButtonVariant.Cue, cueTone: CueTone.Positive, label: '+12*' },
};

export const CueNegativeText: ButtonStory = {
  args: { variant: ButtonVariant.Cue, cueTone: CueTone.Negative, label: '+8' },
};

export const CuePositiveFill: ButtonStory = {
  args: { variant: ButtonVariant.Cue, cueFill: CueFill.Positive, label: '+10' },
};

export const CueNegativeFill: ButtonStory = {
  args: { variant: ButtonVariant.Cue, cueFill: CueFill.Negative, label: '+10' },
};

export const CueMarked: ButtonStory = {
  args: { variant: ButtonVariant.Cue, cueMarked: true, label: '+10' },
};
