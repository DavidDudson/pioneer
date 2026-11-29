import { describe, expect, test } from 'bun:test';

import { ContentKind } from '@pioneer/rules/sdk';
import * as z from 'zod';

import { bareName } from './creature-references';
import { ARBITER } from './testing/arbiter-fixture';
import { coreRulesEntry, coreRulesId, translate } from './testing/import-fixtures';
import { entryOf } from './testing/kind-fixtures';

/** Samples from the content gap audit's backlog: how a creature's carried items and spells resolve or are reported. */

const CASTING = {
  _id: 'casting',
  name: 'Arcane Innate Spells',
  type: 'spellcastingEntry',
  system: { tradition: { value: 'arcane' }, prepared: { value: 'innate' }, spelldc: { dc: 20, value: 10 } },
};

interface Carrying {
  readonly data: Record<string, unknown> | undefined;
  readonly gaps: ReadonlyArray<{ reason: string; field: string; raw: unknown }>;
}

interface Embedded {
  readonly name: string;
  readonly source?: string;
  readonly book?: string;
}

interface ItemSpec {
  readonly id: string;
  readonly type: string;
  readonly embedded: Embedded;
  readonly system: Record<string, unknown>;
}

interface FixtureItem {
  readonly _id: string;
  readonly name: string;
  readonly type: string;
  readonly _stats: { compendiumSource: string } | undefined;
  readonly system: object;
}

function itemOf({ id, type, embedded, system }: ItemSpec): FixtureItem {
  const { name, source, book } = embedded;
  const stats = source === undefined ? undefined : { compendiumSource: source };
  const publication = book === undefined ? undefined : { title: book };

  return { _id: id, name, type, _stats: stats, system: { ...system, publication } };
}

const Cast = z.object({ spell: z.string(), rank: z.number() });
const Casting = z.object({ spells: z.array(Cast) });
const SpellData = z.object({ spellcasting: z.array(Casting) });

function carrying(spells: ReadonlyArray<Embedded>, items: ReadonlyArray<Embedded>): Carrying {
  const placed = spells.map((embedded, index) =>
    itemOf({
      id: `spell${index}`,
      type: 'spell',
      embedded,
      system: { level: { value: 1 }, location: { value: 'casting' } },
    }),
  );

  const carried = items.map((embedded, index) =>
    itemOf({ id: `gear${index}`, type: 'equipment', embedded, system: { quantity: 1 } }),
  );

  const fixture = { ...ARBITER, items: [CASTING, ...placed, ...carried] };

  const spellEntry = coreRulesEntry(ContentKind.Spell, 'dimension-door');
  const itemEntry = coreRulesEntry(ContentKind.Equipment, 'astrolabe');

  const translation = translate([fixture], { known: [spellEntry, itemEntry] });
  const gaps = translation.kindDataGaps.filter(({ field }) => field === 'items' || field === 'spellcasting.spells');

  return {
    data: entryOf(translation, 'arbiter')?.kindData?.data,
    gaps,
  };
}

describe('bareName', () => {
  test.each([
    ['Dimension Door (At Will) (Self Only)', 'Dimension Door'],
    ['Tongues (Constant)', 'Tongues'],
    ['Scroll of Fly (Level 4)', 'Scroll of Fly'],
    ['Corundum (High-Grade) Flail', 'Corundum (High-Grade) Flail'],
    ['Mage Hand', 'Mage Hand'],
  ])('%s is %s', (name, bare) => {
    expect(bareName(name)).toBe(bare);
  });
});

describe('a creature’s spells', () => {
  test('a spell with notes after its name resolves to its entry', () => {
    const { data, gaps } = carrying([{ name: 'Dimension Door (At Will) (Self Only)' }], []);

    expect(gaps).toStrictEqual([]);
    expect(SpellData.parse(data).spellcasting[0]?.spells).toStrictEqual([
      { spell: coreRulesId('spell:dimension-door'), rank: 1 },
    ]);
  });

  test('a spell from a book with no pack names the book', () => {
    const { gaps } = carrying(
      [{ name: 'Mage Hand', source: 'Compendium.pf2e.spells-srd.Item.abc', book: 'Pathfinder Core Rulebook' }],
      [],
    );

    expect(gaps).toMatchObject([
      {
        reason: 'unregistered-book',
        field: 'spellcasting.spells',
        raw: { name: 'Mage Hand', book: 'Pathfinder Core Rulebook' },
      },
    ]);
  });

  test('a spell with no compendium source is the creature’s own', () => {
    const { gaps } = carrying([{ name: 'Establish Ward' }], []);

    expect(gaps).toMatchObject([{ reason: 'custom-item', field: 'spellcasting.spells', raw: 'Establish Ward' }]);
  });
});

describe('a creature’s carried items', () => {
  test('a known item links to its entry', () => {
    const { data, gaps } = carrying([], [{ name: 'Astrolabe' }]);

    expect(gaps).toStrictEqual([]);
    expect(data?.['items']).toStrictEqual([{ item: coreRulesId('equipment:astrolabe') }]);
  });

  test('a scroll, wand or etched weapon is built from a base and a spell, so it is reported as generated', () => {
    const { gaps } = carrying(
      [],
      [{ name: 'Scroll of Haste (Rank 3)' }, { name: '+2 Greater Striking Corundum (High-Grade) Flail' }],
    );

    expect(gaps.map(({ reason, raw }) => [reason, raw])).toStrictEqual([
      ['generated-item', 'Scroll of Haste (Rank 3)'],
      ['generated-item', '+2 Greater Striking Corundum (High-Grade) Flail'],
    ]);
  });

  test('an item of a legacy book names it; one the creature made has no source', () => {
    const { gaps } = carrying(
      [],
      [
        { name: 'Formula Book', source: 'Compendium.pf2e.equipment-srd.Item.xyz', book: 'Pathfinder Core Rulebook' },
        { name: 'Beaded Earrings' },
      ],
    );

    expect(gaps.map(({ reason, raw }) => [reason, raw])).toStrictEqual([
      ['unregistered-book', { name: 'Formula Book', book: 'Pathfinder Core Rulebook' }],
      ['custom-item', 'Beaded Earrings'],
    ]);
  });
});
