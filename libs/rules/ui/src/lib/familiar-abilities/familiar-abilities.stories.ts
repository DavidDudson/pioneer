import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, within } from 'storybook/test';

import { FamiliarAbilities } from './familiar-abilities.component';
import {
  AMPHIBIOUS,
  RECALL_FAMILIAR,
  RECALL_FAMILIAR_SPENT,
  SHARE_SENSES,
  SPELL_DELIVERY,
  spendNothing,
} from './familiar-abilities.fixtures';

type FamiliarAbilitiesStory = StoryObj<FamiliarAbilities>;

const meta: Meta<FamiliarAbilities> = {
  title: 'Rules/Familiar abilities',
  component: FamiliarAbilities,
  args: { abilities: [AMPHIBIOUS, RECALL_FAMILIAR], spend: spendNothing },
};

export default meta;

/** A familiar ability and a master ability with a use left. */
export const OfTheDay: FamiliarAbilitiesStory = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Amphibious')).toBeVisible();
    await expect(canvas.getByText('1/1 uses')).toBeVisible();
  },
};

/** A used ability says it is used up and when it comes back. */
export const Spent: FamiliarAbilitiesStory = {
  args: { abilities: [AMPHIBIOUS, RECALL_FAMILIAR_SPENT] },
};

/** Share Senses names the familiar's senses; Spell Delivery says the familiar carries touch spells. */
export const ThroughTheFamiliar: FamiliarAbilitiesStory = {
  args: { abilities: [SHARE_SENSES, SPELL_DELIVERY] },
};

/** No abilities chosen yet. */
export const Empty: FamiliarAbilitiesStory = {
  args: { abilities: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('No abilities chosen. Pick them in the plan.')).toBeVisible();
  },
};
