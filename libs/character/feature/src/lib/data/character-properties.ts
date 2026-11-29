import type { Character } from '@pioneer/character/domain';
import { PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor } from '@pioneer/frontier/data';
import type { ValueOf } from '@pioneer/shared/kernel';

/** The ids of a character's properties, which a table is asked to show by. */
export const CharacterPropertyId = {
  Name: 'name',
  Ancestry: 'ancestry',
  Class: 'class',
  Level: 'level',
  Updated: 'updated',
} as const;

export type CharacterPropertyId = ValueOf<typeof CharacterPropertyId>;

/** The headers of the character properties, spelled out in full so the key check sees them. */
export const CharacterColumnMessage = {
  Name: 'character.list.columns.name',
  Ancestry: 'character.list.columns.ancestry',
  Class: 'character.list.columns.class',
  Level: 'character.list.columns.level',
  Updated: 'character.list.columns.updated',
} as const;

const NAME_PROPERTY: PropertyDescriptor<Character, unknown, CharacterPropertyId> = {
  id: CharacterPropertyId.Name,
  label: CharacterColumnMessage.Name,
  kind: PropertyKindId.Text,
  value: (character) => character.name,
  hideable: false,
  width: 'md',
};

/** The ancestry's id; a table that shows its name gives the property a cell that looks it up. */
const ANCESTRY_PROPERTY: PropertyDescriptor<Character, unknown, CharacterPropertyId> = {
  id: CharacterPropertyId.Ancestry,
  label: CharacterColumnMessage.Ancestry,
  kind: PropertyKindId.Text,
  value: (character) => character.ancestry ?? '',
  width: 'md',
};

/** The class's id, empty until the class slot is picked; see the ancestry for its name. */
const CLASS_PROPERTY: PropertyDescriptor<Character, unknown, CharacterPropertyId> = {
  id: CharacterPropertyId.Class,
  label: CharacterColumnMessage.Class,
  kind: PropertyKindId.Text,
  value: (character) => character.classId ?? '',
  width: 'md',
};

const LEVEL_PROPERTY: PropertyDescriptor<Character, unknown, CharacterPropertyId> = {
  id: CharacterPropertyId.Level,
  label: CharacterColumnMessage.Level,
  kind: PropertyKindId.Number,
  value: (character) => character.level,
  width: 'sm',
};

const UPDATED_PROPERTY: PropertyDescriptor<Character, unknown, CharacterPropertyId> = {
  id: CharacterPropertyId.Updated,
  label: CharacterColumnMessage.Updated,
  kind: PropertyKindId.Date,
  value: (character) => character.updatedAt,
  width: 'md',
};

/**
 * What a character has, in the order a table lists it. A table picks the ids it shows, so a new property is one entry
 * here. Every property the list can be filtered by (`CharacterFilterProperty`) is one of these.
 */
export const CHARACTER_PROPERTIES: ReadonlyArray<PropertyDescriptor<Character, unknown, CharacterPropertyId>> = [
  NAME_PROPERTY,
  ANCESTRY_PROPERTY,
  CLASS_PROPERTY,
  LEVEL_PROPERTY,
  UPDATED_PROPERTY,
];
