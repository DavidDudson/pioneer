import type { PropertyDescriptor } from '@pioneer/frontier/data';
import type { ValueOf } from '@pioneer/shared/kernel';

import { ClassPickerMessage } from '../class-picker/class-picker-messages';
import { ClassPickerColumn } from '../class-picker/class-picker-row';
import type { ClassPickerRow, KeyAttributePickerRow, SubclassPickerRow } from '../class-picker/class-picker-row';
import { chipsOf } from './chips-of';
import { CommonPropertyMessage, NAME_PROPERTY, SOURCE_PROPERTY } from './common-properties';
import { words } from './message-line';
import { RulesPropertyKindId } from './rules-property-kinds';

/** The ids of the properties the class pickers list, which a table is asked to show by. */
export const ClassPropertyId = {
  Name: NAME_PROPERTY.id,
  KeyAttribute: 'keyAttribute',
  HitPoints: ClassPickerColumn.HitPoints,
  Skills: 'skills',
  Tradition: 'tradition',
  Proficiencies: 'proficiencies',
  Summary: 'summary',
  Modifier: ClassPickerColumn.Modifier,
  Score: 'score',
  Notes: 'notes',
  Source: SOURCE_PROPERTY.id,
} as const;

export type ClassPropertyId = ValueOf<typeof ClassPropertyId>;

const KEY_ATTRIBUTE_PROPERTY: PropertyDescriptor<ClassPickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.KeyAttribute,
  label: ClassPickerMessage.KeyAttribute,
  kind: RulesPropertyKindId.Boosts,
  value: (row) => [row.keyAttribute],
  sortable: false,
  width: 'md',
};

const HIT_POINTS_PROPERTY: PropertyDescriptor<ClassPickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.HitPoints,
  label: ClassPickerMessage.HitPoints,
  kind: RulesPropertyKindId.Amount,
  value: (row) => ({ key: ClassPickerMessage.HitPointsValue, value: row.hitPoints }),
  width: 'sm',
};

/** The skills it trains by name, then how many more the player picks. */
const SKILLS_PROPERTY: PropertyDescriptor<ClassPickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.Skills,
  label: ClassPickerMessage.Skills,
  kind: RulesPropertyKindId.Messages,
  value: (row) => [
    ...row.skills.map(words),
    { key: ClassPickerMessage.AdditionalSkills, params: { count: row.additionalSkills } },
  ],
  sortable: false,
  width: 'md',
};

const TRADITION_PROPERTY: PropertyDescriptor<ClassPickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.Tradition,
  label: ClassPickerMessage.Tradition,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.traditions),
  sortable: false,
  width: 'sm',
};

const PROFICIENCIES_PROPERTY: PropertyDescriptor<ClassPickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.Proficiencies,
  label: ClassPickerMessage.Proficiencies,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.proficiencies),
  sortable: false,
  width: 'lg',
};

const CLASS_NOTES_PROPERTY: PropertyDescriptor<ClassPickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.Notes,
  label: CommonPropertyMessage.Notes,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.note === undefined ? [] : [row.note]),
  sortable: false,
  width: 'md',
};

/** What a class has, in the order the class picker lists it: what it is, its tradition and starting ranks, its source. */
export const CLASS_PROPERTIES: ReadonlyArray<PropertyDescriptor<ClassPickerRow, unknown, ClassPropertyId>> = [
  NAME_PROPERTY,
  KEY_ATTRIBUTE_PROPERTY,
  HIT_POINTS_PROPERTY,
  SKILLS_PROPERTY,
  TRADITION_PROPERTY,
  PROFICIENCIES_PROPERTY,
  CLASS_NOTES_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the class picker shows, in order. */
export const CLASS_PICKER_COLUMNS: ReadonlyArray<ClassPropertyId> = CLASS_PROPERTIES.map(({ id }) => id);

const SUBCLASS_SUMMARY_PROPERTY: PropertyDescriptor<SubclassPickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.Summary,
  label: CommonPropertyMessage.Summary,
  kind: RulesPropertyKindId.Summary,
  value: (row) => row.summary,
  sortable: false,
  width: 'lg',
};

const SUBCLASS_NOTES_PROPERTY: PropertyDescriptor<SubclassPickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.Notes,
  label: CommonPropertyMessage.Notes,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.note === undefined ? [] : [row.note]),
  sortable: false,
  width: 'md',
};

/** What a subclass has: its name, what it grants, a note and its source. */
export const SUBCLASS_PROPERTIES: ReadonlyArray<PropertyDescriptor<SubclassPickerRow, unknown, ClassPropertyId>> = [
  NAME_PROPERTY,
  SUBCLASS_SUMMARY_PROPERTY,
  SUBCLASS_NOTES_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the subclass picker shows, in order. */
export const SUBCLASS_PICKER_COLUMNS: ReadonlyArray<ClassPropertyId> = SUBCLASS_PROPERTIES.map(({ id }) => id);

const KEY_ATTRIBUTE_MODIFIER_PROPERTY: PropertyDescriptor<KeyAttributePickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.Modifier,
  label: CommonPropertyMessage.Modifier,
  kind: RulesPropertyKindId.Modifier,
  value: (row) => row.modifier,
  width: 'sm',
};

const SCORE_PROPERTY: PropertyDescriptor<KeyAttributePickerRow, unknown, ClassPropertyId> = {
  id: ClassPropertyId.Score,
  label: ClassPickerMessage.Score,
  kind: RulesPropertyKindId.FacetNumber,
  value: (row) => row.score,
  sortable: false,
  width: 'sm',
};

/** What a key attribute has: its name, the character's modifier in it and its score. */
export const KEY_ATTRIBUTE_PROPERTIES: ReadonlyArray<
  PropertyDescriptor<KeyAttributePickerRow, unknown, ClassPropertyId>
> = [NAME_PROPERTY, KEY_ATTRIBUTE_MODIFIER_PROPERTY, SCORE_PROPERTY];

/** The columns the key attribute picker shows, in order. */
export const KEY_ATTRIBUTE_PICKER_COLUMNS: ReadonlyArray<ClassPropertyId> = KEY_ATTRIBUTE_PROPERTIES.map(
  ({ id }) => id,
);
