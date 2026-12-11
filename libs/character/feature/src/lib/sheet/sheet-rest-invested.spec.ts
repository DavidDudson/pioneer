import { InventoryItemId } from '@pioneer/character/domain';
import { describe, expect, it } from 'vitest';

import { investedLines, investedPicks } from './sheet-rest-invested';
import type { RestInvestable } from './sheet-rest-invested';

const id = (digit: string): InventoryItemId =>
  InventoryItemId.parse(
    `${digit.repeat(8)}-${digit.repeat(4)}-4${digit.repeat(3)}-8${digit.repeat(3)}-${digit.repeat(12)}`,
  );

const CLOAK: RestInvestable = { id: id('1'), name: 'Cloak', invested: true };
const RING: RestInvestable = { id: id('2'), name: 'Ring', invested: false };
const ITEMS = [CLOAK, RING];

describe('daily preparations investing', () => {
  it.each([
    { name: 'nothing staged', staged: {}, picks: undefined },
    { name: 'a change taken back', staged: { [CLOAK.id]: true }, picks: undefined },
    { name: 'an item swapped', staged: { [CLOAK.id]: false, [RING.id]: true }, picks: [RING.id] },
    { name: 'an item added', staged: { [RING.id]: true }, picks: [CLOAK.id, RING.id] },
    { name: 'every item taken off', staged: { [CLOAK.id]: false }, picks: [] },
  ])('picks the invested items for $name', ({ staged, picks }) => {
    expect(investedPicks(ITEMS, staged)).toStrictEqual(picks);
  });

  it('words the items coming off before the ones going on', () => {
    expect(investedLines(ITEMS, { [RING.id]: true, [CLOAK.id]: false })).toStrictEqual([
      { key: 'character.sheet.rest.investedOff', params: { name: 'Cloak' } },
      { key: 'character.sheet.rest.investedOn', params: { name: 'Ring' } },
    ]);
  });
});
