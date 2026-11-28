import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { Rarity } from '@pioneer/rules/sdk';

import { SLOT_FACTS } from '../../testing/slot-picker-fixtures';
import { SlotTraitsCell } from './slot-traits-cell.component';

type SlotTraitsStory = StoryObj<SlotTraitsCell>;

const meta: Meta<SlotTraitsCell> = {
  title: 'Rules/Properties/Slot traits',
  component: SlotTraitsCell,
  args: { entity: { facts: { ...SLOT_FACTS, rarity: Rarity.Common } } },
};

export default meta;

/** A common entry shows its traits only. */
export const Common: SlotTraitsStory = {};

/** A rarity above common comes first, toned by it. */
export const Uncommon: SlotTraitsStory = { args: { entity: { facts: SLOT_FACTS } } };

/** A legacy entry a newer one replaces is flagged. */
export const Legacy: SlotTraitsStory = {
  args: { entity: { facts: { ...SLOT_FACTS, legacy: true, replacedBy: ['Sudden Charge'] } } },
};

/** An option no entry stands behind has no traits. */
export const NoEntry: SlotTraitsStory = { args: { entity: { facts: undefined } } };
