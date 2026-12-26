import { describe, expect, test } from 'bun:test';

import { characterProblems } from './generate-character-problems';
import { blankIn, CLASS_TIMEOUT_MS, contentOf, generatorIn, PLAYER_CORE_CLASSES } from './generate-character-testing';
import { sweep } from './generation-sweep';

const content = await contentOf();
const generated = generatorIn(content);

describe('generateCharacter over Player Core, classes 1', () => {
  test.each(PLAYER_CORE_CLASSES.slice(0, 4))(
    '%s has no open or invalid slot at each spot level',
    (className) => {
      for (const level of sweep.spotLevels) {
        const result = generated(blankIn(content, className), level, level);
        expect({ level, problems: characterProblems(result, content, className) }).toEqual({ level, problems: [] });
      }
    },
    CLASS_TIMEOUT_MS,
  );
});
