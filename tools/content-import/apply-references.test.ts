import { describe, expect, test } from 'bun:test';

import { BacklogGapType, BacklogItem, BacklogItemType, KindDataGapReason } from '@pioneer/interop/foundry';

import { newArchetypes, wantedReferences, withFilledReferences, withoutFilledGaps } from './apply-references.ts';

const PACK = 'battlecry';
const FIELDS: ReadonlySet<string> = new Set(['archetype']);

function gapped(slug: string, field: string, leftOut: boolean): BacklogItem {
  const item = {
    type: BacklogItemType.Entry,
    pack: PACK,
    slug,
    gaps: [
      { type: BacklogGapType.Field, reason: KindDataGapReason.UnresolvedReference, field, raw: [] },
      { type: BacklogGapType.Rule, key: 'Strike', raw: {} },
    ],
  };

  return BacklogItem.parse(leftOut ? { ...item, leftOut: { reason: 'no-kind-data', detail: 'x' } } : item);
}

const BACKLOG = [gapped('feat:arcana-of-iron', 'archetype', false), gapped('feat:left-out', 'archetype', true)];

describe('wantedReferences', () => {
  test('names the fields an entry of the pack has an unresolved reference gap on, but not a left-out entry', () => {
    expect([...wantedReferences(BACKLOG, PACK, FIELDS)]).toStrictEqual([
      ['feat:arcana-of-iron', new Set(['archetype'])],
    ]);
    expect([...wantedReferences(BACKLOG, 'other', FIELDS)]).toStrictEqual([]);
    expect([...wantedReferences(BACKLOG, PACK, new Set(['ancestry']))]).toStrictEqual([]);
  });
});

describe('withFilledReferences', () => {
  const wanted = wantedReferences(BACKLOG, PACK, FIELDS);

  test("sets a wanted field the entry lacks, to the import's, and reports the gap it answers", () => {
    const entries = [
      { slug: 'feat:arcana-of-iron', data: { level: 1 } },
      { slug: 'feat:other', data: {} },
    ];

    const fresh = new Map<string, unknown>([['feat:arcana-of-iron', { level: 9, archetype: 'war-mage' }]]);
    const merge = withFilledReferences(entries, fresh, wanted);

    expect(merge.entries).toStrictEqual([
      { slug: 'feat:arcana-of-iron', data: { level: 1, archetype: 'war-mage' } },
      entries[1],
    ]);
    expect([...merge.filled]).toStrictEqual(['feat:arcana-of-iron|archetype']);
  });

  test('keeps a field the entry holds, and an entry the import still cannot resolve', () => {
    const held = [{ slug: 'feat:arcana-of-iron', data: { archetype: 'mine' } }];
    const fresh = new Map<string, unknown>([['feat:arcana-of-iron', { archetype: 'war-mage' }]]);

    expect(withFilledReferences(held, fresh, wanted).entries).toStrictEqual(held);
    expect(withFilledReferences([{ slug: 'feat:arcana-of-iron', data: {} }], new Map(), wanted).filled).toStrictEqual(
      [],
    );
  });
});

describe('withoutFilledGaps', () => {
  test('drops the answered gap and keeps the entry for its other gaps; a left-out entry stays', () => {
    const [answered, leftOut] = withoutFilledGaps(BACKLOG, PACK, new Set(['feat:arcana-of-iron|archetype']));

    expect(answered).toMatchObject({ slug: 'feat:arcana-of-iron', gaps: [{ type: BacklogGapType.Rule }] });
    expect(leftOut).toBe(BACKLOG[1]);
  });

  test('drops an entry left with no gap', () => {
    const only = BacklogItem.parse({
      type: BacklogItemType.Entry,
      pack: PACK,
      slug: 'feat:only',
      gaps: [
        { type: BacklogGapType.Field, reason: KindDataGapReason.UnresolvedReference, field: 'archetype', raw: [] },
      ],
    });

    expect(withoutFilledGaps([only], PACK, new Set(['feat:only|archetype']))).toStrictEqual([]);
  });
});

describe('newArchetypes', () => {
  test("the pack's archetypes the pack lacks by slug", () => {
    const fresh = [
      { pack: PACK, kind: 'archetype', slug: 'archetype:war-mage' },
      { pack: PACK, kind: 'archetype', slug: 'archetype:guardian' },
      { pack: PACK, kind: 'feat', slug: 'feat:x' },
      { pack: 'other', kind: 'archetype', slug: 'archetype:y' },
    ];

    expect(newArchetypes(fresh, PACK, [{ slug: 'archetype:guardian' }]).map(({ slug }) => slug)).toStrictEqual([
      'archetype:war-mage',
    ]);
  });
});
