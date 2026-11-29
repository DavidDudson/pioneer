import { describe, expect, test } from 'bun:test';

import { predicateStrings } from './content-gaps.ts';
import { ruleKeys, summarisedKeys } from './presentation.ts';
import { Tally } from './tally.ts';

describe('Tally', () => {
  test('counts an entry once per name and ranks by entries', () => {
    const tally = new Tally();

    tally.add('b', 'few', 'a/x');
    tally.add('b', 'many', 'a/x');
    tally.add('b', 'many', 'a/x');
    tally.add('b', 'many', 'a/y');

    expect(tally.rows('b').map((row) => [row.name, row.entries])).toEqual([
      ['many', 2],
      ['few', 1],
    ]);
  });

  test('an unknown bucket has no rows', () => {
    expect(new Tally().rows('none')).toEqual([]);
  });
});

describe('presentation scan', () => {
  test('reads the registry keys', () => {
    expect(ruleKeys("  FlatModifier: 'FlatModifier',\n  Aura: 'Aura',\n")).toEqual(['FlatModifier', 'Aura']);
  });

  test('reads the summarised set', () => {
    const source = 'export const SUMMARISED = new Set([RuleElementKey.Sense, RuleElementKey.Weakness]);';

    expect([...summarisedKeys(source)]).toEqual(['Sense', 'Weakness']);
  });
});

describe('predicateStrings', () => {
  test('returns string values, not keys', () => {
    expect(predicateStrings({ key: 'X', predicate: [{ gte: ['level', 'rank'] }, 'self:armored'] })).toEqual([
      'level',
      'rank',
      'self:armored',
    ]);
  });
});
