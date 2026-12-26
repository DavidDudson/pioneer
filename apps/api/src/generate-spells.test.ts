import { describe, expect, test } from 'bun:test';

import { CharacterLevel, characterSlots } from '@pioneer/character/domain';
import { assert, constantFrom, integer, property } from 'fast-check';

import {
  blankIn,
  CLASS_TIMEOUT_MS,
  contentOf,
  generatorIn,
  PLAYER_CORE_CLASSES,
  SEED_MAX,
} from './generate-character-testing';
import { CASTERS, DEITY_CLASSES, isSpellSlot, openSpellSlots, spellProblems } from './generate-spells-problems';
import { sweep } from './generation-sweep';

const PROPERTY_RUNS = 12;

// SAFETY: widening the `CASTERS` tuple of string literals to `readonly string[]` is always sound; it only lets `includes` take any class name.
const NON_CASTERS = PLAYER_CORE_CLASSES.filter((name) => !(CASTERS as ReadonlyArray<string>).includes(name));
const CORE_PACKS = ['core-rules', 'player-core'];
const CORE_CASTERS = CASTERS.filter((name) => !DEITY_CLASSES.has(name));
const FIRST_LEVEL = CharacterLevel.parse(1);
const LAST_LEVEL = CharacterLevel.parse(20);
const SEED = 3;

const content = await contentOf();
const coreContent = await contentOf(CORE_PACKS);
const generated = generatorIn(content);
const coreGenerated = generatorIn(coreContent);

describe('generated spell picks', () => {
  test(
    'any seed, caster and level 1 to 20 holds a spell in every slot',
    () => {
      assert(
        property(
          integer({ min: 0, max: SEED_MAX }),
          constantFrom(...CASTERS),
          constantFrom(...sweep.propertyLevels),
          (seed, className, level) =>
            spellProblems(generated(blankIn(content, className), seed, level), content, className).length === 0,
        ),
        sweep.parameters(PROPERTY_RUNS),
      );
    },
    CLASS_TIMEOUT_MS,
  );

  test.each([...CORE_CASTERS])(
    '%s, with only the Player Core packs enabled, picks spells of those packs',
    (className) => {
      const level = CharacterLevel.parse(10);
      const result = coreGenerated(blankIn(coreContent, className), SEED, level);
      expect(spellProblems(result, coreContent, className)).toEqual([]);
    },
    CLASS_TIMEOUT_MS,
  );

  test.each([...NON_CASTERS])(
    '%s has no spell slot of its own, and any a dedication adds are filled',
    (className) => {
      const first = generated(blankIn(content, className), SEED, FIRST_LEVEL);
      expect(characterSlots(first.character.document, content).filter((slot) => isSpellSlot(slot))).toEqual([]);
      const last = generated(blankIn(content, className), SEED, LAST_LEVEL);
      expect(openSpellSlots(last, content)).toEqual([]);
    },
    CLASS_TIMEOUT_MS,
  );
});
