import { ContentId, FamiliarAbilityType, FrequencyPeriod, RichText, SourceRef } from '@pioneer/rules/sdk';

import type { FamiliarAbilityView } from './familiar-abilities';
import type { FamiliarSwapView } from './familiar-swap';

function paragraph(text: string): RichText {
  return RichText.parse([{ type: 'paragraph', content: [{ type: 'text', text }] }]);
}

const PLAYER_CORE = [SourceRef.parse({ kind: 'book', book: 'player-core', page: 213 })];

/** A familiar ability with no frequency. */
export const AMPHIBIOUS: FamiliarAbilityView = {
  id: ContentId.parse('0198a3c0-0000-7000-8000-00000000a001'),
  name: 'Amphibious',
  type: FamiliarAbilityType.Familiar,
  text: paragraph('Your familiar gains a swim Speed of 25 feet and can breathe water.'),
  sources: PLAYER_CORE,
  uses: undefined,
};

/** A master ability with a use left today. */
export const RECALL_FAMILIAR: FamiliarAbilityView = {
  id: ContentId.parse('0198a3c0-0000-7000-8000-00000000a002'),
  name: 'Recall Familiar',
  type: FamiliarAbilityType.Master,
  text: paragraph('Once per day, you can teleport your familiar to your space from up to 1 mile away.'),
  sources: PLAYER_CORE,
  source: 'Pip',
  uses: { key: 'recall-familiar', current: 1, max: 1, recharge: FrequencyPeriod.Day },
};

/** The same ability once it is used. */
export const RECALL_FAMILIAR_SPENT: FamiliarAbilityView = {
  ...RECALL_FAMILIAR,
  uses: { key: 'recall-familiar', current: 0, max: 1, recharge: FrequencyPeriod.Day },
};

/** Amphibious as the one ability Versatile Form can change, to either of two others. */
export const SWAP_AMPHIBIOUS: FamiliarSwapView = {
  slot: 'familiar-ability:1',
  name: 'Amphibious',
  rows: [
    { id: 'lifelink', name: 'Lifelink', disabledReason: undefined },
    { id: 'tough', name: 'Tough', disabledReason: undefined },
  ],
};

/** A master ability that shares the familiar's senses. */
export const SHARE_SENSES: FamiliarAbilityView = {
  id: ContentId.parse('0198a3c0-0000-7000-8000-00000000a003'),
  name: 'Share Senses',
  type: FamiliarAbilityType.Master,
  text: paragraph('You can project your senses into your familiar.'),
  sources: PLAYER_CORE,
  source: 'Pip',
  through: { kind: 'senses', senses: ['low-light-vision', 'scent'] },
  uses: undefined,
};

/** Share Senses with a familiar that has no special senses. */
export const SHARE_SENSES_PLAIN: FamiliarAbilityView = { ...SHARE_SENSES, through: { kind: 'senses', senses: [] } };

/** A master ability that sends touch spells through the familiar. */
export const SPELL_DELIVERY: FamiliarAbilityView = {
  ...SHARE_SENSES,
  id: ContentId.parse('0198a3c0-0000-7000-8000-00000000a004'),
  name: 'Spell Delivery',
  through: { kind: 'delivery' },
};

/** A spend that does nothing, for stories and specs that do not read the result. */
export async function spendNothing(): Promise<void> {
  await Promise.resolve();
}
