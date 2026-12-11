import { describe, expect, test } from 'bun:test';

import { ContentKind, contentPackFromContents } from '@pioneer/rules/sdk';

import { playerCorePack } from './json-packs';

const PACK = await playerCorePack();

const SPECIES = contentPackFromContents(PACK).otherEntries.filter(({ kind }) => kind === ContentKind.CompanionSpecies);

function rules(name: string): ReadonlyArray<unknown> | undefined {
  const data = named(name)?.data;

  return data !== undefined && 'block' in data ? data.block.supportRules : undefined;
}

function named(name: string): (typeof SPECIES)[number] | undefined {
  return SPECIES.find((entry) => entry.name === name);
}

describe('Player Core companion species', () => {
  test('holds the sixteen animal companions of Player Core pages 206 to 210', () => {
    expect(SPECIES.map(({ name }) => String(name)).toSorted()).toEqual(
      [
        'Ape',
        'Arboreal Sapling',
        'Badger',
        'Bat',
        'Bear',
        'Bird',
        'Boar',
        'Cat',
        'Crocodile',
        'Dromaeosaur',
        'Horse',
        'Horse (Large)',
        'Riding Drake',
        'Scorpion',
        'Shark',
        'Snake',
        'Wolf',
      ].toSorted(),
    );
  });

  test('senses and special rules are structured', () => {
    expect(named('Bear')?.data).toMatchObject({
      block: { senses: ['low-light vision', 'scent (imprecise, 30 feet)'] },
    });
    expect(named('Horse')?.data).toMatchObject({ block: { special: ['mount'] } });
  });

  test('support benefit and advanced maneuver are structured', () => {
    expect(named('Ape')?.data).toMatchObject({ block: { maneuver: 'Frightening Display' } });
    expect(named('Bear')?.data).toMatchObject({
      block: { support: expect.stringContaining('1d8 slashing damage from the bear') },
    });

    const lacking = SPECIES.filter(
      ({ data }) => !('block' in data) || data.block.support === undefined || data.block.maneuver === undefined,
    ).map(({ name }) => String(name));

    expect(lacking).toEqual([]);
  });

  test('support rules read the tier and reach options', () => {
    expect(rules('Bear')).toHaveLength(2);
    expect(rules('Ape')).toMatchObject([{ key: 'HitEffect', effect: { kind: 'condition', condition: 'frightened' } }]);
    expect(rules('Wolf')).toHaveLength(2);

    for (const { name, data } of SPECIES) {
      expect('block' in data && (data.block.supportRules ?? []).length > 0, String(name)).toBe(true);
    }
  });

  test('the wolf reads the creatures it threatens, as its Support Benefit does', () => {
    expect(JSON.stringify(rules('Wolf'))).not.toContain('target:in-companion-reach');
    expect(JSON.stringify(rules('Wolf'))).toContain('target:threatened-by-companion');
  });

  test('each species names an advanced maneuver action of the pack, named for its maneuver', () => {
    const actions = contentPackFromContents(PACK).otherEntries.filter(({ kind }) => kind === ContentKind.Action);

    const mismatched = SPECIES.flatMap(({ name, data }) => {
      const block = 'block' in data ? data.block : undefined;
      const action = actions.find(({ slug }) => slug === block?.maneuverAction);

      return action !== undefined && String(action.name) === block?.maneuver ? [] : [String(name)];
    });

    expect(mismatched).toEqual([]);
  });

  test('a horse is Medium or Large, as two entries over one block', () => {
    expect(named('Horse')?.data).toMatchObject({ block: { size: 'medium', speed: 40 } });
    expect(named('Horse (Large)')?.data).toMatchObject({ block: { size: 'large', speed: 40 } });
  });

  test('the bear is Small, 35 feet, with 8 Hit Points, jaws and an agile claw', () => {
    expect(named('Bear')?.data).toMatchObject({
      block: {
        size: 'small',
        speed: 35,
        ancestryHp: 8,
        extraSkill: 'intimidation',
        attributes: { str: 3, dex: 2, con: 2, int: -4, wis: 1, cha: 0 },
        attacks: [
          { slug: 'jaws', damage: { dice: 1, die: 'd8', damageType: 'piercing' } },
          { slug: 'claw', damage: { dice: 1, die: 'd6', damageType: 'slashing' } },
        ],
      },
    });
  });

  test('attacks carry the traits Player Core lists for them', () => {
    expect(named('Bear')?.data).toMatchObject({
      block: { attacks: [{ traits: [] }, { traits: ['agile'] }] },
    });

    expect(named('Cat')?.data).toMatchObject({
      block: { attacks: [{ traits: ['finesse'] }, { traits: ['agile', 'finesse'] }] },
    });

    expect(named('Horse')?.data).toMatchObject({ block: { attacks: [{ traits: ['agile'] }] } });
  });

  test('the bird flies 60 feet and its land Speed is 10', () => {
    expect(named('Bird')?.data).toMatchObject({ block: { speed: 10, movement: { fly: 60 } } });
  });
});
