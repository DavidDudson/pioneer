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

/**
 * The row that adds what is typed in the search box as a Lore, when it names no skill or Lore the slot lists: picking
 * it picks `lore:<what was typed>`, which the builder keeps under its topic. A name is listed when it folds to the topic
 * of a listed one (`Sailing!`, `Säiling`). None for a name with no topic, or too long.
 */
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
