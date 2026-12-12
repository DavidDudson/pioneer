import { describe, expect, test } from 'bun:test';

import { predicateTable } from '@pioneer/rules/sdk/testing';

import { predicateStrings, tallyUnsetOptions } from './content-gaps.ts';
import { Entry } from './schemas.ts';
import { Bucket, Tally } from './tally.ts';

const known = {
  namespaces: new Map([
    ['self', 'known'],
    ['disease', 'situational'],
  ]),
  literals: new Set<string>(),
};

function entryWith(predicate: ReadonlyArray<string>): Entry {
  return Entry.parse({
    pack: 'p',
    slug: 'e',
    kind: 'feat',
    rules: [{ key: 'FlatModifier', predicate: predicateTable(predicate) }],
  });
}

function unset(predicate: ReadonlyArray<string>): Array<string> {
  const tally = new Tally();

  tallyUnsetOptions(tally, [entryWith(predicate)], known);

  return tally.rows(Bucket.Option).map((row) => row.name);
}

describe('predicateStrings', () => {
  test('skips comparison operands', () => {
    const rule = { key: 'X', predicate: { nodes: [{ gte: ['level', 'rank'] }, 'self:armored'], roots: [0, 1] } };

    expect(predicateStrings(rule)).toEqual(['self:armored']);
  });
});

describe('tallyUnsetOptions', () => {
  test('a known namespace is not a gap', () => {
    expect(unset(['self:armored'])).toEqual([]);
  });

  test('a situational namespace is a gap', () => {
    expect(unset(['disease:ghoul-fever'])).toEqual(['(situational) disease']);
  });

  test('an unlisted namespace is a gap', () => {
    expect(unset(['mystery:thing'])).toEqual(['(unlisted namespace) mystery']);
  });

  test('a placeholder option is skipped', () => {
    expect(unset(['disease:{item|slug}'])).toEqual([]);
  });
});
