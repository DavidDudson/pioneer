import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { Rarity } from '@pioneer/rules/sdk';

import { RarityTraitsCell } from './rarity-traits-cell.component';

type RarityTraitsStory = StoryObj<RarityTraitsCell>;

const meta: Meta<RarityTraitsCell> = {
  title: 'Rules/Properties/Rarity traits',
  component: RarityTraitsCell,
  args: { entity: { rarity: Rarity.Common, traits: [{ label: 'Fighter' }, { label: 'Flourish' }] } },
};

export default meta;

/** A common entry shows only its traits. */
export const Common: RarityTraitsStory = {};

/** A rarity above common comes first, toned by it. */
export const Rare: RarityTraitsStory = {
  args: { entity: { rarity: Rarity.Rare, traits: [{ label: 'Fighter' }] } },
};
