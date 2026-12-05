import { describe, expect, test } from 'bun:test';

import { ContentKind, contentPackFromContents, RuleElements } from '@pioneer/rules/sdk';
import * as z from 'zod';

import { playerCorePack } from './json-packs';

const SPECIES = contentPackFromContents(await playerCorePack()).otherEntries.filter(
  ({ kind }) => kind === ContentKind.CompanionSpecies,
);

function named(name: string): (typeof SPECIES)[number] | undefined {
  return SPECIES.find((entry) => entry.name === name);
}

const Block = z.looseObject({ supportRules: z.array(z.unknown()) });

const SupportRules = z.looseObject({ block: Block });

/** Whether a species' Support Benefit rules are all well-formed rule elements. */
function holdsRuleElements(species: (typeof SPECIES)[number]): boolean {
  const held = SupportRules.safeParse(species.data);

  if (!held.success) {
    return false;
  }

  const { supportRules } = held.data.block;

  return RuleElements.safeParse(supportRules).success;
}

/** The key of each rule element in the species' Support Benefit, in order. */
function ruleKeys(name: string): ReadonlyArray<string> {
  const rules: unknown = named(name)?.data;
  const text = JSON.stringify(rules);

  return [...text.matchAll(/"key":"(?<key>DamageDice|Note)"/gu)].flatMap((match) => match.groups?.['key'] ?? []);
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

  test('every species words its Support Benefit and names its advanced maneuver', () => {
    expect(named('Bear')?.data).toMatchObject({
      block: { maneuver: 'Bear Hug', support: expect.stringContaining('mauls your enemies') },
    });

    const worded = SPECIES.filter(({ data }) => {
      const text = JSON.stringify(data);

      return text.includes('"support":') && text.includes('"maneuver":');
    });

    expect(worded).toHaveLength(SPECIES.length);
  });

  test('attacks carry the traits the book lists: agile claws, finesse jaws for a cat', () => {
    expect(named('Bear')?.data).toMatchObject({
      block: { attacks: [{ slug: 'jaws' }, { slug: 'claw', traits: ['agile'] }] },
    });
    expect(named('Cat')?.data).toMatchObject({
      block: { attacks: [{ traits: ['finesse'] }, { traits: ['agile', 'finesse'] }] },
    });
  });

  test('every Support Benefit is rule elements, or a Note of its wording where they cannot say it', () => {
    expect(SPECIES.filter((species) => !holdsRuleElements(species))).toStrictEqual([]);
    expect(ruleKeys('Bear')).toStrictEqual(['DamageDice', 'DamageDice']);
    expect(ruleKeys('Ape')).toStrictEqual(['Note']);
    expect(SPECIES.filter(({ data }) => JSON.stringify(data).includes('"supportRules":'))).toHaveLength(SPECIES.length);
  });

  test('every advanced maneuver is an action with a cost and its effect', () => {
    expect(named('Bear')?.data).toMatchObject({
      block: { maneuverAction: { cost: 'one', requirements: expect.stringContaining('claw Strike') } },
    });
    expect(named('Cat')?.data).toMatchObject({ block: { maneuverAction: { traits: ['flourish'] } } });
    expect(named('Riding Drake')?.data).toMatchObject({
      block: { maneuverAction: { cost: 'two', frequency: { max: 1, per: 'hour' } } },
    });
    expect(SPECIES.filter(({ data }) => JSON.stringify(data).includes('"maneuverAction":'))).toHaveLength(
      SPECIES.length,
    );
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

  test('the bird flies 60 feet and its land Speed is 10', () => {
    expect(named('Bird')?.data).toMatchObject({ block: { speed: 10, movement: { fly: 60 } } });
  });
});
