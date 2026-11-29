import type { PropertyDescriptor } from '@pioneer/frontier/data';
import type { ValueOf } from '@pioneer/shared/kernel';

import { ATTRIBUTE_MESSAGES } from '../attributes/attributes-messages';
import { PROFICIENCY_NAMES } from '../proficiency-rank/proficiency-rank-messages';
import { SLOT_RARITY_MESSAGES, SlotPickerMessage } from '../slot-picker/slot-picker-messages';
import { SlotPickerColumn } from '../slot-picker/slot-picker-row';
import type {
  AttributePickerRow,
  LanguagePickerRow,
  SkillPickerRow,
  SlotPickerRow,
} from '../slot-picker/slot-picker-row';
import { SlotTraitsCell } from './cells/slot-traits-cell.component';
import { chipsOf } from './chips-of';
import {
  CommonPropertyId,
  CommonPropertyMessage,
  LEVEL_PROPERTY,
  NAME_PROPERTY,
  SOURCE_PROPERTY,
} from './common-properties';
import type { Ranked } from './message-line';
import { RulesPropertyKindId } from './rules-property-kinds';

/** How far up the ranks each is, so a skill sorts by training. */
const RANK_ORDER: ReadonlyArray<string> = Object.keys(PROFICIENCY_NAMES);

/** How rare each rarity is, so a language sorts from common to unique. */
const RARITY_ORDER: ReadonlyArray<string> = Object.keys(SLOT_RARITY_MESSAGES);

/** The ids of the properties the slot, skill, attribute and language pickers list, which a table is asked to show by. */
export const SlotPropertyId = {
  Name: NAME_PROPERTY.id,
  Level: LEVEL_PROPERTY.id,
  Traits: CommonPropertyId.Traits,
  Summary: 'summary',
  Attribute: 'attribute',
  Rank: SlotPickerColumn.Rank,
  Modifier: SlotPickerColumn.Modifier,
  ArmorPenalty: SlotPickerColumn.ArmorPenalty,
  Boosted: SlotPickerColumn.Boosted,
  Rarity: SlotPickerColumn.Rarity,
  Script: SlotPickerColumn.Script,
  Known: 'known',
  Source: SOURCE_PROPERTY.id,
} as const;

export type SlotPropertyId = ValueOf<typeof SlotPropertyId>;

/** The level of the entry behind an option, which sorts first when no entry stands behind it. */
const SLOT_LEVEL_PROPERTY: PropertyDescriptor<SlotPickerRow, unknown, SlotPropertyId> = {
  ...LEVEL_PROPERTY,
  value: (row) => row.facts?.level,
};

/** Flags and a rarity above common come first, which the plain traits do not show. */
const SLOT_TRAITS_PROPERTY: PropertyDescriptor<SlotPickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Traits,
  label: CommonPropertyMessage.Traits,
  kind: RulesPropertyKindId.Chips,
  value: (row) => row.facts?.traits ?? [],
  cell: SlotTraitsCell,
  sortable: false,
  width: 'md',
};

const SLOT_SUMMARY_PROPERTY: PropertyDescriptor<SlotPickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Summary,
  label: CommonPropertyMessage.Summary,
  kind: RulesPropertyKindId.Summary,
  value: (row) => row.facts?.summary ?? [],
  sortable: false,
  width: 'lg',
};

/** What an option of a slot has: its name, then what its content entry says of itself, then where it comes from. */
export const SLOT_PROPERTIES: ReadonlyArray<PropertyDescriptor<SlotPickerRow, unknown, SlotPropertyId>> = [
  NAME_PROPERTY,
  SLOT_LEVEL_PROPERTY,
  SLOT_TRAITS_PROPERTY,
  SLOT_SUMMARY_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the slot picker shows, in order. */
export const SLOT_PICKER_COLUMNS: ReadonlyArray<SlotPropertyId> = SLOT_PROPERTIES.map(({ id }) => id);

const SKILL_ATTRIBUTE_PROPERTY: PropertyDescriptor<SkillPickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Attribute,
  label: SlotPickerMessage.Attribute,
  kind: RulesPropertyKindId.FacetLabels,
  value: (row) => (row.attribute === undefined ? [] : [ATTRIBUTE_MESSAGES[row.attribute]]),
  sortable: false,
  width: 'sm',
};

const RANK_PROPERTY: PropertyDescriptor<SkillPickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Rank,
  label: SlotPickerMessage.Rank,
  kind: RulesPropertyKindId.RankedLabel,
  value: (row): Ranked => ({ key: PROFICIENCY_NAMES[row.rank], order: RANK_ORDER.indexOf(row.rank) }),
  width: 'sm',
};

const SKILL_MODIFIER_PROPERTY: PropertyDescriptor<SkillPickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Modifier,
  label: CommonPropertyMessage.Modifier,
  kind: RulesPropertyKindId.Modifier,
  value: (row) => row.modifier,
  width: 'sm',
};

const ARMOR_PENALTY_PROPERTY: PropertyDescriptor<SkillPickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.ArmorPenalty,
  label: SlotPickerMessage.ArmorPenalty,
  kind: RulesPropertyKindId.Modifier,
  value: (row) => row.armorPenalty,
  width: 'sm',
};

/** What a skill has: its name, its governing attribute, the character's rank and modifier, and the armour's penalty. */
export const SKILL_PROPERTIES: ReadonlyArray<PropertyDescriptor<SkillPickerRow, unknown, SlotPropertyId>> = [
  NAME_PROPERTY,
  SKILL_ATTRIBUTE_PROPERTY,
  RANK_PROPERTY,
  SKILL_MODIFIER_PROPERTY,
  ARMOR_PENALTY_PROPERTY,
];

/** The columns the skill picker shows, in order. */
export const SKILL_PICKER_COLUMNS: ReadonlyArray<SlotPropertyId> = SKILL_PROPERTIES.map(({ id }) => id);

const ATTRIBUTE_MODIFIER_PROPERTY: PropertyDescriptor<AttributePickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Modifier,
  label: CommonPropertyMessage.Modifier,
  kind: RulesPropertyKindId.Modifier,
  value: (row) => row.modifier,
  width: 'sm',
};

const BOOSTED_PROPERTY: PropertyDescriptor<AttributePickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Boosted,
  label: SlotPickerMessage.Boosted,
  kind: RulesPropertyKindId.Modifier,
  value: (row) => row.boosted,
  width: 'sm',
};

/** What an attribute has: its name, the modifier now and the modifier once boosted. */
export const ATTRIBUTE_PROPERTIES: ReadonlyArray<PropertyDescriptor<AttributePickerRow, unknown, SlotPropertyId>> = [
  NAME_PROPERTY,
  ATTRIBUTE_MODIFIER_PROPERTY,
  BOOSTED_PROPERTY,
];

/** The columns the attribute picker shows, in order. */
export const ATTRIBUTE_PICKER_COLUMNS: ReadonlyArray<SlotPropertyId> = ATTRIBUTE_PROPERTIES.map(({ id }) => id);

const RARITY_PROPERTY: PropertyDescriptor<LanguagePickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Rarity,
  label: SlotPickerMessage.Rarity,
  kind: RulesPropertyKindId.RankedLabel,
  value: (row): Ranked => ({ key: SLOT_RARITY_MESSAGES[row.rarity], order: RARITY_ORDER.indexOf(row.rarity) }),
  width: 'sm',
};

const SCRIPT_PROPERTY: PropertyDescriptor<LanguagePickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Script,
  label: SlotPickerMessage.Script,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.script === undefined ? [] : [row.script]),
  width: 'sm',
};

const KNOWN_PROPERTY: PropertyDescriptor<LanguagePickerRow, unknown, SlotPropertyId> = {
  id: SlotPropertyId.Known,
  label: SlotPickerMessage.Known,
  kind: RulesPropertyKindId.Messages,
  value: (row) => [{ key: row.known ? SlotPickerMessage.KnownYes : SlotPickerMessage.KnownNo }],
  sortable: false,
  width: 'sm',
};

/** What a language has: its name, rarity and script, whether the character knows it, and its source. */
export const LANGUAGE_PROPERTIES: ReadonlyArray<PropertyDescriptor<LanguagePickerRow, unknown, SlotPropertyId>> = [
  NAME_PROPERTY,
  RARITY_PROPERTY,
  SCRIPT_PROPERTY,
  KNOWN_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the language picker shows, in order. */
export const LANGUAGE_PICKER_COLUMNS: ReadonlyArray<SlotPropertyId> = LANGUAGE_PROPERTIES.map(({ id }) => id);
