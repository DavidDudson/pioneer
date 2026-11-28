import type { PickerSort } from '@pioneer/frontier/data';
import {
  Attribute,
  LORE_CHOICE_PREFIX,
  LORE_NAME_MAX_LENGTH,
  LoreText,
  loreTopicSlug,
  Proficiency,
} from '@pioneer/rules/sdk';

import { shownBy } from '../origin-picker/origin-picker-table';
import type { FormattedSort, Say, ShownRows } from '../origin-picker/origin-picker-table';
import { PROFICIENCY_NAMES } from '../proficiency-rank/proficiency-rank-messages';
import { SLOT_RARITY_MESSAGES, SlotPickerMessage } from './slot-picker-messages';
import { SlotPickerColumn } from './slot-picker-row';
import type { AttributePickerRow, LanguagePickerRow, SkillPickerRow, SlotPickerRow } from './slot-picker-row';

/** How far up the ranks each is, so a skill sorts by training. */
const RANK_ORDER: ReadonlyArray<string> = Object.keys(PROFICIENCY_NAMES);

/** How rare each rarity is, so a language sorts from common to unique. */
const RARITY_ORDER: ReadonlyArray<string> = Object.keys(SLOT_RARITY_MESSAGES);

/** How an option orders by a column: the level of its entry, those without one first, then name. */
function slotOrder(left: SlotPickerRow, right: SlotPickerRow, sort: PickerSort): number {
  return sort.column === SlotPickerColumn.Level ? (left.facts?.level ?? -1) - (right.facts?.level ?? -1) : 0;
}

/** How a skill orders by a column: the rank the character has in it, its modifier or its armor penalty, then name. */
function skillOrder(left: SkillPickerRow, right: SkillPickerRow, sort: PickerSort): number {
  if (sort.column === SlotPickerColumn.Rank) {
    return RANK_ORDER.indexOf(left.rank) - RANK_ORDER.indexOf(right.rank);
  }

  if (sort.column === SlotPickerColumn.ArmorPenalty) {
    return (left.armorPenalty ?? 0) - (right.armorPenalty ?? 0);
  }

  return sort.column === SlotPickerColumn.Modifier ? (left.modifier ?? 0) - (right.modifier ?? 0) : 0;
}

/** How an attribute orders by a column: the modifier now, or the modifier once boosted, then name. */
function attributeOrder(left: AttributePickerRow, right: AttributePickerRow, sort: PickerSort): number {
  if (sort.column === SlotPickerColumn.Modifier) {
    return left.modifier - right.modifier;
  }

  return sort.column === SlotPickerColumn.Boosted ? left.boosted - right.boosted : 0;
}

/** How a language orders by a column: how rare it is, or its script (those without one first), then name. */
function languageOrder(left: LanguagePickerRow, right: LanguagePickerRow, sort: FormattedSort): number {
  if (sort.column === SlotPickerColumn.Rarity) {
    return RARITY_ORDER.indexOf(left.rarity) - RARITY_ORDER.indexOf(right.rarity);
  }

  return sort.column === SlotPickerColumn.Script ? sort.format.compare(left.script ?? '', right.script ?? '') : 0;
}

/** The options whose name holds `query`, by name or level when asked. */
export const shownSlotRows: ShownRows<SlotPickerRow> = shownBy(slotOrder);

/** The skills whose name holds `query`, by name, rank, modifier or armor penalty when asked. */
export const shownSkillRows: ShownRows<SkillPickerRow> = shownBy(skillOrder);

/** The languages whose name holds `query`, by name, rarity or script when asked. */
export const shownLanguageRows: ShownRows<LanguagePickerRow> = shownBy(languageOrder);

/** The attributes whose name holds `query`, by name or modifier when asked. */
export const shownAttributeRows: ShownRows<AttributePickerRow> = shownBy(attributeOrder);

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
