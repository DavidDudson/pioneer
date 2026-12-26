import { describe, expect, test } from 'bun:test';

import { CharacterLevel } from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import { assert, constantFrom, integer, property } from 'fast-check';

import { characterProblems } from './generate-character-problems';
import {
  blankIn,
  CLASS_TIMEOUT_MS,
  contentOf,
  generatorIn,
  PLAYER_CORE_CLASSES,
  SEED_MAX,
} from './generate-character-testing';
import { sweep } from './generation-sweep';

const PROPERTY_RUNS = 12;

const content = await contentOf();

/** A character with nothing picked, or only `className` if given. */
function blank(className?: string): Character {
  return blankIn(content, className);
}

const generated = generatorIn(content);

describe('generateCharacter over Player Core', () => {
  test(
    'the same seed gives the same character',
    () => {
      const level = CharacterLevel.parse(5);
      expect(generated(blank(), 11, level).character.document).toEqual(
        generated(blank(), 11, level).character.document,
      );
    },
    CLASS_TIMEOUT_MS,
  );

  test(
    'a champion never keeps a Signature Weapon it has no weapon for',
    () => {
      // Seed 5 at level 5 once took the Yaoguai ancestry feat Signature Weapon, which picks among owned weapons, and
      // A build holds none while it is generated, so the choice stayed open.
      const result = generated(blank('Champion'), 5, CharacterLevel.parse(5));
      expect(characterProblems(result, content, 'Champion')).toEqual([]);
    },
    CLASS_TIMEOUT_MS,
  );

  test(
    'a cleric is never given a deity without a divine font',
    () => {
      // Seed 1_928_365_696 once picked Atheists and Free Agents, leaving the divine font and divine skill unpickable.
      const result = generated(blank('Cleric'), 1_928_365_696, CharacterLevel.parse(1));
      expect(characterProblems(result, content, 'Cleric')).toEqual([]);
    },
    CLASS_TIMEOUT_MS,
  );

  test(
    'any seed, class and level 1 to 20 has no open or invalid slot',
    () => {
      assert(
        property(
          integer({ min: 0, max: SEED_MAX }),
          constantFrom(...PLAYER_CORE_CLASSES),
          constantFrom(...sweep.propertyLevels),
          (seed, className, level) =>
            characterProblems(generated(blank(className), seed, level), content, className).length === 0,
        ),
        sweep.parameters(PROPERTY_RUNS),
      );
    },
    CLASS_TIMEOUT_MS,
  );
});
