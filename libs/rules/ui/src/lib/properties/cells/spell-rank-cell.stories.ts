import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { SpellRankCell } from './spell-rank-cell.component';

type SpellRankStory = StoryObj<SpellRankCell>;

const meta: Meta<SpellRankCell> = {
  title: 'Rules/Properties/Spell rank',
  component: SpellRankCell,
  args: { entity: { rank: 3, cantrip: false, heightenedTo: undefined } },
};

export default meta;

/** A spell at its own rank. */
export const Ranked: SpellRankStory = {};

/** A cantrip reads "Cantrip" in place of its rank. */
export const Cantrip: SpellRankStory = { args: { entity: { rank: 1, cantrip: true, heightenedTo: undefined } } };

/** A slot casts the spell above its own rank. */
export const Heightened: SpellRankStory = { args: { entity: { rank: 1, cantrip: false, heightenedTo: 3 } } };
