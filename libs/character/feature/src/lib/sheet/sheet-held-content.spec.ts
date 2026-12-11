import { ContentId, SpellRank } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import type { EffectOption } from './sheet-effects';
import { heldViews, unheldChoices } from './sheet-held-content';

const BLESSING = ContentId.parse('00000000-0000-4000-8000-000000000001');
const HEARTH = ContentId.parse('00000000-0000-4000-8000-000000000002');
const GONE = ContentId.parse('00000000-0000-4000-8000-000000000003');

function option(id: ContentId, name: string): EffectOption {
  return { id, name, formula: undefined, polymorph: false, rankFloor: SpellRank.parse(1), forms: [] };
}

const OPTIONS = [option(BLESSING, 'Harvestman’s Blessing'), option(HEARTH, 'Blessing of the Hearth')];

describe(heldViews, () => {
  it('names each boon held in the order it was added, and by id when no content has it', () => {
    expect(heldViews([HEARTH, GONE], OPTIONS)).toStrictEqual([
      { id: HEARTH, name: 'Blessing of the Hearth' },
      { id: GONE, name: GONE },
    ]);
  });
});

describe(unheldChoices, () => {
  it.each([
    ['nothing held', [], [BLESSING, HEARTH]],
    ['one held', [BLESSING], [HEARTH]],
    ['every effect held', [BLESSING, HEARTH], []],
  ])('offers the effects not yet held when %s', (_case, held, offered) => {
    expect(unheldChoices(held, OPTIONS).map(({ value }) => value)).toStrictEqual(offered);
  });
});
