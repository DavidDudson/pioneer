import type { PropertyDescriptor } from '@pioneer/frontier/data';
import type { ValueOf } from '@pioneer/shared/kernel';

import { ATTRIBUTE_MESSAGES } from '../attributes/attributes-messages';
import { SIZE_MESSAGES } from '../build-summary/build-summary-messages';
import { OriginPickerMessage } from '../origin-picker/origin-picker-messages';
import { OriginPickerColumn } from '../origin-picker/origin-picker-row';
import type { AncestryPickerRow, BackgroundPickerRow, HeritagePickerRow } from '../origin-picker/origin-picker-row';
import { chipsOf } from './chips-of';
import { CommonPropertyMessage, NAME_PROPERTY, SOURCE_PROPERTY, TRAITS_PROPERTY } from './common-properties';
import { words } from './message-line';
import { RulesPropertyKindId } from './rules-property-kinds';

/** The ids of the properties the origin pickers list, which a table is asked to show by. */
export const OriginPropertyId = {
  Name: NAME_PROPERTY.id,
  HitPoints: OriginPickerColumn.HitPoints,
  Size: 'size',
  Speed: OriginPickerColumn.Speed,
  Boosts: 'boosts',
  Flaws: 'flaws',
  Languages: 'languages',
  Traits: TRAITS_PROPERTY.id,
  Ancestry: 'ancestry',
  Summary: 'summary',
  Grants: 'grants',
  Skill: 'skill',
  Lore: 'lore',
  Feat: 'feat',
  Notes: 'notes',
  Source: SOURCE_PROPERTY.id,
} as const;

export type OriginPropertyId = ValueOf<typeof OriginPropertyId>;

const HIT_POINTS_PROPERTY: PropertyDescriptor<AncestryPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.HitPoints,
  label: OriginPickerMessage.HitPoints,
  kind: RulesPropertyKindId.Amount,
  value: (row) => ({ key: OriginPickerMessage.HitPointsValue, value: row.hitPoints }),
  width: 'sm',
};

const SIZE_PROPERTY: PropertyDescriptor<AncestryPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Size,
  label: OriginPickerMessage.Size,
  kind: RulesPropertyKindId.FacetLabels,
  value: (row) => [SIZE_MESSAGES[row.size]],
  sortable: false,
  width: 'sm',
};

const SPEED_PROPERTY: PropertyDescriptor<AncestryPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Speed,
  label: OriginPickerMessage.Speed,
  kind: RulesPropertyKindId.Amount,
  value: (row) => ({ key: OriginPickerMessage.SpeedValue, value: row.speed }),
  width: 'sm',
};

const ANCESTRY_BOOSTS_PROPERTY: PropertyDescriptor<AncestryPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Boosts,
  label: OriginPickerMessage.Boosts,
  kind: RulesPropertyKindId.Boosts,
  value: (row) => row.boosts,
  sortable: false,
  width: 'md',
};

const FLAWS_PROPERTY: PropertyDescriptor<AncestryPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Flaws,
  label: OriginPickerMessage.Flaws,
  kind: RulesPropertyKindId.FacetLabels,
  value: (row) => row.flaws.map((flaw) => ATTRIBUTE_MESSAGES[flaw]),
  sortable: false,
  width: 'sm',
};

const LANGUAGES_PROPERTY: PropertyDescriptor<AncestryPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Languages,
  label: OriginPickerMessage.Languages,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.languages),
  sortable: false,
  width: 'md',
};

/**
 * What an ancestry has, in the order the ancestry picker lists it: its name, what a member is (hit points, size,
 * speed), what it gives and costs, its traits and its source.
 */
export const ANCESTRY_PROPERTIES: ReadonlyArray<PropertyDescriptor<AncestryPickerRow, unknown, OriginPropertyId>> = [
  NAME_PROPERTY,
  HIT_POINTS_PROPERTY,
  SIZE_PROPERTY,
  SPEED_PROPERTY,
  ANCESTRY_BOOSTS_PROPERTY,
  FLAWS_PROPERTY,
  LANGUAGES_PROPERTY,
  TRAITS_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the ancestry picker shows, in order. */
export const ANCESTRY_PICKER_COLUMNS: ReadonlyArray<OriginPropertyId> = ANCESTRY_PROPERTIES.map(({ id }) => id);

const HERITAGE_ANCESTRY_PROPERTY: PropertyDescriptor<HeritagePickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Ancestry,
  label: OriginPickerMessage.Ancestry,
  kind: RulesPropertyKindId.Messages,
  value: (row) => [row.ancestry === undefined ? { key: OriginPickerMessage.Versatile } : words(row.ancestry)],
  sortable: false,
  width: 'sm',
};

const HERITAGE_SUMMARY_PROPERTY: PropertyDescriptor<HeritagePickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Summary,
  label: CommonPropertyMessage.Summary,
  kind: RulesPropertyKindId.Summary,
  value: (row) => row.summary,
  sortable: false,
  width: 'lg',
};

const GRANTS_PROPERTY: PropertyDescriptor<HeritagePickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Grants,
  label: OriginPickerMessage.Grants,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.grants),
  sortable: false,
  width: 'md',
};

/** What a heritage has: its name, its ancestry, what it does and what it grants, and its source. */
export const HERITAGE_PROPERTIES: ReadonlyArray<PropertyDescriptor<HeritagePickerRow, unknown, OriginPropertyId>> = [
  NAME_PROPERTY,
  HERITAGE_ANCESTRY_PROPERTY,
  HERITAGE_SUMMARY_PROPERTY,
  GRANTS_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the heritage picker shows, in order. */
export const HERITAGE_PICKER_COLUMNS: ReadonlyArray<OriginPropertyId> = HERITAGE_PROPERTIES.map(({ id }) => id);

const BACKGROUND_BOOSTS_PROPERTY: PropertyDescriptor<BackgroundPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Boosts,
  label: OriginPickerMessage.Boosts,
  kind: RulesPropertyKindId.Boosts,
  value: (row) => row.boosts,
  sortable: false,
  width: 'md',
};

const SKILL_PROPERTY: PropertyDescriptor<BackgroundPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Skill,
  label: OriginPickerMessage.Skill,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.skills),
  sortable: false,
  width: 'sm',
};

const LORE_PROPERTY: PropertyDescriptor<BackgroundPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Lore,
  label: OriginPickerMessage.Lore,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.lores),
  sortable: false,
  width: 'sm',
};

const FEAT_PROPERTY: PropertyDescriptor<BackgroundPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Feat,
  label: OriginPickerMessage.Feat,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.feats),
  sortable: false,
  width: 'md',
};

const BACKGROUND_NOTES_PROPERTY: PropertyDescriptor<BackgroundPickerRow, unknown, OriginPropertyId> = {
  id: OriginPropertyId.Notes,
  label: CommonPropertyMessage.Notes,
  kind: RulesPropertyKindId.Chips,
  value: (row) => chipsOf(row.note === undefined ? [] : [row.note]),
  sortable: false,
  width: 'md',
};

/** What a background has: its name, boosts, the skill and Lore it trains, the feat it grants, a note and its source. */
export const BACKGROUND_PROPERTIES: ReadonlyArray<PropertyDescriptor<BackgroundPickerRow, unknown, OriginPropertyId>> =
  [
    NAME_PROPERTY,
    BACKGROUND_BOOSTS_PROPERTY,
    SKILL_PROPERTY,
    LORE_PROPERTY,
    FEAT_PROPERTY,
    BACKGROUND_NOTES_PROPERTY,
    SOURCE_PROPERTY,
  ];

/** The columns the background picker shows, in order. */
export const BACKGROUND_PICKER_COLUMNS: ReadonlyArray<OriginPropertyId> = BACKGROUND_PROPERTIES.map(({ id }) => id);
