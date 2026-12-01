import { describe, expect, test } from 'bun:test';

import { ContentId, RuleElementKey } from '@pioneer/rules/sdk';

import type { Fields } from './translate-choice-reads';
import { translateRules } from './translate-rules';
import type { RuleTranslation } from './translate-rules';

const ENTRY = ContentId.parse('00000000-0000-5000-8000-000000000000');

function translated(raw: Fields): RuleTranslation {
  return translateRules(ENTRY, [raw], {
    lang: {
      PF2E: {
        SpecificRule: {
          MartialProficiency: {
            MartialPolearmsAndSpears: 'Martial Polearms and Spears',
            SimpleFirearmsCrossbows: 'Simple Firearms and Crossbows',
          },
        },
        Weapon: { Base: { 'crescent-cross': 'Crescent Cross' } },
      },
    },
    values: { item: 'Item' },
  });
}

describe('MartialProficiency from Foundry', () => {
  test('a label with no slug names the proficiency, as Foundry derives it', () => {
    const { rules, untranslated } = translated({
      definition: ['item:category:martial', { or: ['item:group:polearm', 'item:group:spear'] }],
      key: 'MartialProficiency',
      label: 'PF2E.SpecificRule.MartialProficiency.MartialPolearmsAndSpears',
      sameAs: 'simple',
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only, so toEqual takes the partial expected literal.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      {
        key: RuleElementKey.MartialProficiency,
        definition: ['item:category:martial', { or: ['item:group:polearm', 'item:group:spear'] }],
        display: { label: 'Martial Polearms and Spears' },
        sameAs: 'simple',
        slug: 'martial-polearms-and-spears',
      },
    ]);
  });

  test('a base weapon label names a base weapon proficiency', () => {
    const { rules, untranslated } = translated({
      definition: ['item:base:crescent-cross'],
      key: 'MartialProficiency',
      label: 'PF2E.Weapon.Base.crescent-cross',
      sameAs: 'simple',
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only, so toEqual takes the partial expected literal.
    expect(rules as ReadonlyArray<unknown>).toEqual([expect.objectContaining({ slug: 'crescent-cross' })]);
  });

  test('a rank number is the rank by name, and a slug the rule gave is kept', () => {
    const { rules, untranslated } = translated({
      definition: ['item:category:simple', { or: ['item:group:firearm', 'item:group:crossbow'] }],
      key: 'MartialProficiency',
      label: 'PF2E.SpecificRule.MartialProficiency.SimpleFirearmsCrossbows',
      slug: 'simple-firearms-crossbows',
      value: 2,
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only, so toEqual takes the partial expected literal.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      expect.objectContaining({ slug: 'simple-firearms-crossbows', value: 'expert' }),
    ]);
  });

  test('a definition that reads a pick stays in the backlog', () => {
    const raw = {
      definition: ['item:base:{item|flags.system.rulesSelections.weapon}', 'item:category:advanced'],
      key: 'MartialProficiency',
      sameAs: 'martial',
      slug: 'advanced-student-of-archery-weapon',
    };

    const { rules, untranslated } = translated(raw);

    expect(rules).toEqual([]);

    expect(untranslated).toEqual([{ entry: ENTRY, key: 'MartialProficiency', raw }]);
  });

  test.each([
    [1, 'trained'],
    [3, 'master'],
    [4, 'legendary'],
    ['expert', 'expert'],
  ])('a value of %p reads as %p', (value, expected) => {
    const { rules } = translated({
      definition: ['item:category:martial'],
      key: 'MartialProficiency',
      slug: 'martial',
      value,
    });

    // SAFETY: widening only, so toEqual takes the partial expected literal.
    expect((rules as ReadonlyArray<unknown>)[0]).toEqual(expect.objectContaining({ value: expected }));
  });

  test.each([0, 5, 1.5])('a value of %p names no rank, so the rule stays in the backlog', (value) => {
    const { rules, untranslated } = translated({
      definition: ['item:category:martial'],
      key: 'MartialProficiency',
      slug: 'martial',
      value,
    });

    expect(rules).toEqual([]);
    expect(untranslated).toHaveLength(1);
  });
});
