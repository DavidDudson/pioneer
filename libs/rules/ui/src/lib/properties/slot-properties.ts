import type { PropertyDescriptor } from '@pioneer/frontier/data';

import { ATTRIBUTE_MESSAGES } from '../attributes/attributes-messages';
import { PickerCellMessage } from '../picker-cells/picker-cell-messages';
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
import { RulesPropertyKindId } from './rules-property-kinds';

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

/** The level of the entry behind an option, which sorts first when no entry stands behind it. */
const SLOT_LEVEL_PROPERTY: PropertyDescriptor<SlotPickerRow> = {
  ...LEVEL_PROPERTY,
  label: PickerCellMessage.LevelColumn,
  value: (row) => row.facts?.level,
};

/** Flags and a rarity above common come first, which the plain traits do not show. */
const SLOT_TRAITS_PROPERTY: PropertyDescriptor<SlotPickerRow> = {
  id: SlotPropertyId.Traits,
  label: CommonPropertyMessage.Traits,
  kind: RulesPropertyKindId.Chips,
  value: (row) => row.facts?.traits ?? [],
  cell: SlotTraitsCell,
  sortable: false,
  width: 'md',
};

const SLOT_SUMMARY_PROPERTY: PropertyDescriptor<SlotPickerRow> = {
  id: SlotPropertyId.Summary,
  label: CommonPropertyMessage.Summary,
  kind: RulesPropertyKindId.Summary,
  value: (row) => row.facts?.summary ?? [],
  sortable: false,
  width: 'lg',
};

/** What an option of a slot has: its name, then what its content entry says of itself, then where it comes from. */
export const SLOT_PROPERTIES: ReadonlyArray<PropertyDescriptor<SlotPickerRow>> = [
  NAME_PROPERTY,
  SLOT_LEVEL_PROPERTY,
  SLOT_TRAITS_PROPERTY,
  SLOT_SUMMARY_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the slot picker shows, in order. */
export const SLOT_PICKER_COLUMNS: ReadonlyArray<string> = SLOT_PROPERTIES.map(({ id }) => id);

const SKILL_ATTRIBUTE_PROPERTY: PropertyDescriptor<SkillPickerRow> = {
  id: SlotPropertyId.Attribute,
  label: SlotPickerMessage.Attribute,
  kind: RulesPropertyKindId.FacetLabels,
  value: (row) => (row.attribute === undefined ? [] : [ATTRIBUTE_MESSAGES[row.attribute]]),
  sortable: false,
  width: 'sm',
};

const RANK_PROPERTY: PropertyDescriptor<SkillPickerRow> = {
  id: SlotPropertyId.Rank,
  label: SlotPickerMessage.Rank,
  kind: RulesPropertyKindId.FacetLabels,
  value: (row) => [PROFICIENCY_NAMES[row.rank]],
  width: 'sm',
};

const SKILL_MODIFIER_PROPERTY: PropertyDescriptor<SkillPickerRow> = {
  id: SlotPropertyId.Modifier,
  label: CommonPropertyMessage.Modifier,
  kind: RulesPropertyKindId.Modifier,
  value: (row) => row.modifier,
  width: 'sm',
};

const ARMOR_PENALTY_PROPERTY: PropertyDescriptor<SkillPickerRow> = {
  id: SlotPropertyId.ArmorPenalty,
  label: SlotPickerMessage.ArmorPenalty,
  kind: RulesPropertyKindId.Modifier,
  value: (row) => row.armorPenalty,
  width: 'sm',
};

/** What a skill has: its name, its governing attribute, the character's rank and modifier, and the armour's penalty. */
export const SKILL_PROPERTIES: ReadonlyArray<PropertyDescriptor<SkillPickerRow>> = [
  NAME_PROPERTY,
  SKILL_ATTRIBUTE_PROPERTY,
  RANK_PROPERTY,
  SKILL_MODIFIER_PROPERTY,
  ARMOR_PENALTY_PROPERTY,
];

/** The columns the skill picker shows, in order. */
export const SKILL_PICKER_COLUMNS: ReadonlyArray<string> = SKILL_PROPERTIES.map(({ id }) => id);

const ATTRIBUTE_MODIFIER_PROPERTY: PropertyDescriptor<AttributePickerRow> = {
  id: SlotPropertyId.Modifier,
  label: CommonPropertyMessage.Modifier,
  kind: RulesPropertyKindId.Modifier,
  value: (row) => row.modifier,
  width: 'sm',
};

const BOOSTED_PROPERTY: PropertyDescriptor<AttributePickerRow> = {
  id: SlotPropertyId.Boosted,
  label: SlotPickerMessage.Boosted,
  kind: RulesPropertyKindId.Modifier,
  value: (row) => row.boosted,
  width: 'sm',
};

/** What an attribute has: its name, the modifier now and the modifier once boosted. */
export const ATTRIBUTE_PROPERTIES: ReadonlyArray<PropertyDescriptor<AttributePickerRow>> = [
  NAME_PROPERTY,
  ATTRIBUTE_MODIFIER_PROPERTY,
  BOOSTED_PROPERTY,
];

/** The columns the attribute picker shows, in order. */
export const ATTRIBUTE_PICKER_COLUMNS: ReadonlyArray<string> = ATTRIBUTE_PROPERTIES.map(({ id }) => id);

const RARITY_PROPERTY: PropertyDescriptor<LanguagePickerRow> = {
  id: SlotPropertyId.Rarity,
  label: SlotPickerMessage.Rarity,
  kind: RulesPropertyKindId.FacetLabels,
  value: (row) => [SLOT_RARITY_MESSAGES[row.rarity]],
  width: 'sm',
};

const SCRIPT_PROPERTY: PropertyDescriptor<LanguagePickerRow> = {
  id: SlotPropertyId.Script,
  label: SlotPickerMessage.Script,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.script === undefined ? [] : [row.script]),
  width: 'sm',
};

const KNOWN_PROPERTY: PropertyDescriptor<LanguagePickerRow> = {
  id: SlotPropertyId.Known,
  label: SlotPickerMessage.Known,
  kind: RulesPropertyKindId.Messages,
  value: (row) => [{ key: row.known ? SlotPickerMessage.KnownYes : SlotPickerMessage.KnownNo }],
  sortable: false,
  width: 'sm',
};

/** What a language has: its name, rarity and script, whether the character knows it, and its source. */
export const LANGUAGE_PROPERTIES: ReadonlyArray<PropertyDescriptor<LanguagePickerRow>> = [
  NAME_PROPERTY,
  RARITY_PROPERTY,
  SCRIPT_PROPERTY,
  KNOWN_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the language picker shows, in order. */
export const LANGUAGE_PICKER_COLUMNS: ReadonlyArray<string> = LANGUAGE_PROPERTIES.map(({ id }) => id);
