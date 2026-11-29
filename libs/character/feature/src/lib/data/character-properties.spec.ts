import { CharacterFilterProperty } from '@pioneer/character/domain';
import { CharacterBuilder, humanAncestryId } from '@pioneer/character/domain/testing';
import { describe, expect, it } from 'vitest';

import { CHARACTER_PROPERTIES, CharacterColumnMessage, CharacterPropertyId } from './character-properties';

const ids = CHARACTER_PROPERTIES.map(({ id }) => id);

describe('the character property list', () => {
  it('lists the properties in the order a table shows them, each under its own header', () => {
    expect(ids).toStrictEqual(['name', 'ancestry', 'class', 'level', 'updated']);
    expect(CHARACTER_PROPERTIES.map(({ label }) => label)).toStrictEqual(Object.values(CharacterColumnMessage));
  });

  it('leaves the ancestry and class unsorted, as the server orders by neither', () => {
    const unsorted = CHARACTER_PROPERTIES.filter(({ sortable }) => sortable === false).map(({ id }) => id);
    expect(unsorted).toStrictEqual(['ancestry', 'class']);
  });

  it('has a property for every id the list can be filtered by', () => {
    for (const filterable of CharacterFilterProperty.options) {
      expect(ids).toContain(filterable);
    }
  });

  it('gives each property its own code, so a view can name the column', () => {
    const codes = CHARACTER_PROPERTIES.map(({ code }) => code);

    expect(codes).not.toContain(undefined);
    expect(new Set(codes).size).toBe(CHARACTER_PROPERTIES.length);
  });

  it('lets every column but the name be hidden', () => {
    const shown = CHARACTER_PROPERTIES.filter((property) => property.hideable === true).map(({ id }) => id);

    expect(shown).toStrictEqual(['ancestry', 'class', 'level', 'updated']);
  });

  it('reads each value from the character', () => {
    const character = new CharacterBuilder().named('Kyra').atLevel(3).build();
    const read = Object.fromEntries(CHARACTER_PROPERTIES.map(({ id, value }) => [id, value(character)]));

    expect(read).toStrictEqual({
      name: 'Kyra',
      ancestry: humanAncestryId,
      class: '',
      level: 3,
      updated: character.updatedAt,
    });
  });

  it('names its ids as a type, so a typo in one does not compile', () => {
    const known: CharacterPropertyId = CharacterPropertyId.Level;

    // @ts-expect-error -- "unlisted" is not a character property id.
    const typo: CharacterPropertyId = 'unlisted';

    expect([known, typo]).toStrictEqual(['level', 'unlisted']);
  });
});
