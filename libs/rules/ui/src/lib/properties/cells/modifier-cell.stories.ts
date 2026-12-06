import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { ModifierCell } from './modifier-cell.component';

type ModifierStory = StoryObj<ModifierCell>;

const meta: Meta<ModifierCell> = {
  title: 'Rules/Properties/Modifier',
  component: ModifierCell,
  args: { value: 5 },
};

export default meta;

/** A bonus shows its plus. */
export const Bonus: ModifierStory = {};

/** Zero has no sign. */
export const Zero: ModifierStory = { args: { value: 0 } };

/** A penalty shows its minus. */
export const Penalty: ModifierStory = { args: { value: -2 } };

/** Nothing to show, as a skill with no armor penalty. */
export const Nothing: ModifierStory = { args: { value: undefined } };
