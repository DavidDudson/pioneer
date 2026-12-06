import {
  Attribute,
  LORE_CHOICE_PREFIX,
  LORE_NAME_MAX_LENGTH,
  LoreText,
  loreTopicSlug,
  Proficiency,
} from '@pioneer/rules/sdk';
import type { MessageParams } from '@pioneer/shared/kernel';

import { SlotPickerMessage } from './slot-picker-messages';
import type { SkillPickerRow } from './slot-picker-row';

/** Reads a message key in the active language. */
export type Say = (key: string, params?: MessageParams) => string;

const LORE_WORD = /\s+lore$/iu;

/** The row that adds the typed text as a Lore, unless a listed skill or Lore folds to the same topic (`Sailing!`, `Säiling`). */
export function typedLoreRow(query: string, rows: ReadonlyArray<SkillPickerRow>, say: Say): SkillPickerRow | undefined {
  const typed = query.trim();
  const topic = loreTopicSlug(LoreText.parse(typed));
  const listed = rows.some(({ name }) => loreTopicSlug(LoreText.parse(name)) === topic);

  if (topic === undefined || listed || typed.length > LORE_NAME_MAX_LENGTH) {
    return undefined;
  }

  return {
    id: `${LORE_CHOICE_PREFIX}${typed}`,
    name: say(SlotPickerMessage.AddLore, { name: typed.replace(LORE_WORD, '') }),
    attribute: Attribute.Intelligence,
    rank: Proficiency.Untrained,
    modifier: undefined,
    armorPenalty: undefined,
    disabledReason: undefined,
  };
}
