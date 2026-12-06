import type { Character } from '@pioneer/character/domain';
import { PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor } from '@pioneer/frontier/data';
import type { ValueOf } from '@pioneer/shared/kernel';

import { CharacterAncestryCell } from './cells/character-ancestry-cell.component';
import { CharacterClassCell } from './cells/character-class-cell.component';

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
  code: 'n',
  label: CharacterColumnMessage.Name,
  kind: PropertyKindId.Text,
  value: (character) => character.name,
  hideable: false,
  width: 'md',
};

/** The ancestry's id, shown as its name. */
const ANCESTRY_PROPERTY: PropertyDescriptor<Character, unknown, CharacterPropertyId> = {
  id: CharacterPropertyId.Ancestry,
  code: 'a',
  label: CharacterColumnMessage.Ancestry,
  kind: PropertyKindId.Text,
  value: (character) => character.ancestry ?? '',
  cell: CharacterAncestryCell,
  sortable: false,
  hideable: true,
  width: 'md',
};

/** The class's id, shown as its name; empty until the class slot is picked. */
const CLASS_PROPERTY: PropertyDescriptor<Character, unknown, CharacterPropertyId> = {
  id: CharacterPropertyId.Class,
  code: 'c',
  label: CharacterColumnMessage.Class,
  kind: PropertyKindId.Text,
  value: (character) => character.classId ?? '',
  cell: CharacterClassCell,
  sortable: false,
  hideable: true,
  width: 'md',
};

const LEVEL_PROPERTY: PropertyDescriptor<Character, unknown, CharacterPropertyId> = {
  id: CharacterPropertyId.Level,
  code: 'l',
  label: CharacterColumnMessage.Level,
  kind: PropertyKindId.Number,
  value: (character) => character.level,
  hideable: true,
  width: 'sm',
};

const UPDATED_PROPERTY: PropertyDescriptor<Character, unknown, CharacterPropertyId> = {
  id: CharacterPropertyId.Updated,
  code: 'u',
  label: CharacterColumnMessage.Updated,
  kind: PropertyKindId.Date,
  value: (character) => character.updatedAt,
  hideable: true,
  width: 'md',
};

/** What a character has, in the order a table lists it. */
export const CHARACTER_PROPERTIES: ReadonlyArray<PropertyDescriptor<Character, unknown, CharacterPropertyId>> = [
  NAME_PROPERTY,
  ANCESTRY_PROPERTY,
  CLASS_PROPERTY,
  LEVEL_PROPERTY,
  UPDATED_PROPERTY,
];
