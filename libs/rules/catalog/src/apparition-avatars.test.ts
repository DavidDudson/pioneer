import { describe, expect, test } from 'bun:test';

import { ContentKind, RuleElementKey } from '@pioneer/rules/sdk';
import type { ContentEntry, RuleElement } from '@pioneer/rules/sdk';

import { packEntries } from './testing/pack-entries';

/** The apparition avatar forms: each pack's effects, by the apparition feature that gives the form. */
const AVATARS: ReadonlyArray<readonly [pack: string, feature: string, effects: ReadonlyArray<string>]> = [
  ['war-of-immortals', 'crafter-in-the-vault', ['incarnate-dungeon-burrow', 'incarnate-dungeon-fly']],
  ['war-of-immortals', 'custodian-of-groves-and-gardens', ['peaceful-reaches']],
  ['war-of-immortals', 'echo-of-lost-moments', ['devourer-of-lost-time']],
  ['war-of-immortals', 'impostor-in-hidden-places', ['whisper-hiding-in-shadows']],
  ['war-of-immortals', 'lurker-in-devouring-dark', ['tentacles-from-the-dark']],
  ['war-of-immortals', 'monarch-of-the-fey-courts', ['queen-of-the-winter-court']],
  ['war-of-immortals', 'reveler-in-lost-glee', ['ringmaster-of-the-dark-celebration']],
  ['war-of-immortals', 'stalker-in-darkened-boughs', ['beast-of-the-boughs']],
  ['war-of-immortals', 'steward-of-stone-and-fire', ['blood-of-planets']],
  ['war-of-immortals', 'vanguard-of-roaring-waters', ['river-that-splits-the-world']],
  ['war-of-immortals', 'witness-to-ancient-battles', ['general-of-endless-battle']],
  ['hells-destiny', 'lamentation-of-sinister-deals', ['cosmic-notary']],
  ['myth-speakers', 'shepherd-of-errant-winds', ['will-of-the-winds']],
  ['myth-speakers', 'speaker-in-sibilance', ['medusa-of-merciless-mysteries']],
];

const FORMS = AVATARS.flatMap(([pack, feature, effects]) => effects.map((effect) => ({ pack, feature, effect })));

async function entryOf(pack: string, kind: 'effect' | 'class-feature', slug: string): Promise<ContentEntry> {
  const file = await packEntries(pack, kind);
  const entry = file.find((each) => each.slug === `${kind}:${slug}`);

  if (entry === undefined) {
    throw new Error(`${pack} has no ${kind}:${slug}`);
  }

  return entry;
}

function ruleOf(entry: ContentEntry, key: RuleElementKey): RuleElement | undefined {
  return entry.rules.find((rule) => rule.key === key);
}

describe('apparition avatar forms', () => {
  test.each(FORMS)('$pack has Avatar ($effect) as a polymorph battle form', async ({ pack, effect }) => {
    const entry = await entryOf(pack, 'effect', `spell-effect-avatar-${effect}`);
    const form = ruleOf(entry, RuleElementKey.BattleForm);

    expect(entry.kind).toBe(ContentKind.Effect);
    expect(entry.traits.map(String)).toContain('polymorph');
    expect(form).toMatchObject({
      form: {
        size: 'huge',
        hasHands: true,
        tempHP: 30,
        armorClass: { modifier: '25 + @level' },
        skills: [{ skill: 'skill:athletics', modifier: 35 }],
      },
    });
  });

  test.each(FORMS)('Avatar ($effect) strikes at +33 and links its apparition', async ({ pack, feature, effect }) => {
    const entry = await entryOf(pack, 'effect', `spell-effect-avatar-${effect}`);
    const apparition = await entryOf(pack, 'class-feature', feature);
    const form = ruleOf(entry, RuleElementKey.BattleForm);
    const strikes = form?.key === RuleElementKey.BattleForm ? (form.form.strikes ?? []) : [];

    expect(strikes.length).toBeGreaterThan(0);
    expect(strikes.map(({ modifier }) => Number(modifier))).toEqual(strikes.map(() => 33));
    expect(JSON.stringify(entry.description)).toContain(apparition.id);
  });

  test('every apparition class feature with an Avatar block has a form', async () => {
    const withBlock = await Promise.all(
      ['war-of-immortals', 'hells-destiny', 'myth-speakers'].map(async (pack) => {
        const features = await packEntries(pack, 'class-feature');

        return features
          .filter((feature) => JSON.stringify(feature.description).includes('"text":"Avatar","marks":["strong"]'))
          .map(({ slug }) => `${pack}/${slug.replace('class-feature:', '')}`);
      }),
    );

    expect(new Set(withBlock.flat())).toEqual(new Set(AVATARS.map(([pack, feature]) => `${pack}/${feature}`)));
  });

  test('Incarnate Dungeon is one form that burrows and one that flies', async () => {
    const burrow = await entryOf('war-of-immortals', 'effect', 'spell-effect-avatar-incarnate-dungeon-burrow');
    const fly = await entryOf('war-of-immortals', 'effect', 'spell-effect-avatar-incarnate-dungeon-fly');

    expect(ruleOf(burrow, RuleElementKey.BattleForm)).toMatchObject({ form: { speeds: { land: 50, burrow: 50 } } });
    expect(ruleOf(fly, RuleElementKey.BattleForm)).toMatchObject({ form: { speeds: { land: 50, fly: 50 } } });
  });

  test('the forms that ignore difficult terrain are immune to it and to greater difficult terrain', async () => {
    const peaceful = await entryOf('war-of-immortals', 'effect', 'spell-effect-avatar-peaceful-reaches');

    expect(ruleOf(peaceful, RuleElementKey.Immunity)).toMatchObject({
      type: ['difficult-terrain', 'greater-difficult-terrain'],
    });
  });

  test('General of Endless Battle is immune to immobilized', async () => {
    const general = await entryOf('war-of-immortals', 'effect', 'spell-effect-avatar-general-of-endless-battle');

    expect(ruleOf(general, RuleElementKey.Immunity)).toMatchObject({ type: ['immobilized'] });
  });
});
