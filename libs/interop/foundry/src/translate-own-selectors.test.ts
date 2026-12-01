import { describe, expect, test } from 'bun:test';

import { ContentId, RuleElementKey } from '@pioneer/rules/sdk';
import { present } from '@pioneer/shared/kernel';

import type { Fields } from './translate-choice-reads';
import { translateRules } from './translate-rules';
import type { RuleTranslation } from './translate-rules';

const ENTRY = ContentId.parse('00000000-0000-5000-8000-000000000000');

function translated(raw: Fields, weaponSlug?: string): RuleTranslation {
  return translateRules(ENTRY, [raw], {
    lang: {},
    values: { item: 'Fearcutter' },
    ...present({ weaponSlug }),
  });
}

describe("a weapon's rules aimed at its own rolls", () => {
  test("a DamageDice on {item|id}-damage reaches the weapon slug's damage", () => {
    const { rules, untranslated } = translated(
      { diceNumber: 1, dieSize: 'd6', key: 'DamageDice', selector: '{item|id}-damage' },
      'fearcutter',
    );

    expect(untranslated).toEqual([]);
    expect(rules).toMatchObject([{ key: RuleElementKey.DamageDice, selectors: ['fearcutter-damage'] }]);
  });

  test("a Note on a list of {item|_id}-attack selectors reaches the weapon slug's attack", () => {
    const { rules, untranslated } = translated(
      {
        key: 'Note',
        outcome: ['criticalSuccess'],
        selector: ['{item|_id}-attack'],
        text: '<p>Extra.</p>',
        title: '{item|name}',
      },
      'fearcutter',
    );

    expect(untranslated).toEqual([]);
    expect(rules).toMatchObject([{ key: RuleElementKey.Note, selectors: ['fearcutter-attack'], title: 'Fearcutter' }]);
  });

  test("a DamageAlteration on {item|id}-damage reaches the weapon slug's damage", () => {
    const { rules, untranslated } = translated(
      {
        key: 'DamageAlteration',
        mode: 'override',
        property: 'damage-type',
        selectors: ['{item|id}-damage'],
        value: 'bludgeoning',
      },
      'fearcutter',
    );

    expect(untranslated).toEqual([]);
    expect(rules).toMatchObject([{ selectors: ['fearcutter-damage'] }]);
  });

  test('an entry that is no weapon keeps the element for the backlog', () => {
    const { untranslated } = translated({
      diceNumber: 1,
      dieSize: 'd6',
      key: 'DamageDice',
      selector: '{item|id}-damage',
    });

    expect(untranslated).toHaveLength(1);
  });

  test('a roll Pioneer makes no domain for stays in the backlog', () => {
    const { untranslated } = translated(
      { diceNumber: 1, dieSize: 'd6', key: 'DamageDice', selector: '{item|id}-inline-damage' },
      'fearcutter',
    );

    expect(untranslated).toHaveLength(1);
  });
});
