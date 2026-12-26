import { describe, expect, test } from 'bun:test';

import { blankIn, CLASS_TIMEOUT_MS, contentOf, generatorIn } from './generate-character-testing';
import { CASTERS, spellProblems } from './generate-spells-problems';
import { sweep } from './generation-sweep';

const content = await contentOf();
const generated = generatorIn(content);

describe('generated spell picks, casters 1', () => {
  test.each(CASTERS.slice(0, 3))(
    '%s holds a spell in every slot at each spot level',
    (className) => {
      for (const level of sweep.spotLevels) {
        const result = generated(blankIn(content, className), level, level);
        expect({ level, problems: spellProblems(result, content, className) }).toEqual({ level, problems: [] });
      }
    },
    CLASS_TIMEOUT_MS,
  );
});
