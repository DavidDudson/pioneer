import { describe, expect, test } from 'bun:test';

import { ContentId, RuleElementKey } from '@pioneer/rules/sdk';

import type { Fields } from './translate-choice-reads';
import { translateRules } from './translate-rules';
import type { RuleTranslation } from './translate-rules';

const ENTRY = ContentId.parse('00000000-0000-5000-8000-000000000000');

function translated(raw: Fields): RuleTranslation {
  return translateRules(ENTRY, [raw], { lang: {}, values: { item: '' } });
}

describe('AdjustModifier from Foundry', () => {
  test('a relabel, which only renames the modifier line, is dropped', () => {
    const { rules, untranslated } = translated({
      key: RuleElementKey.AdjustModifier,
      mode: 'add',
      relabel: 'Double Shot',
      selector: 'ranged-attack-roll',
      slug: 'double-shot',
      value: 4,
    });

    expect(untranslated).toEqual([]);
    expect(rules[0]).toMatchObject({ selectors: ['ranged-attack-roll'], slug: 'double-shot' });
    expect(rules[0]).not.toHaveProperty('relabel');
  });
});

describe('AdjustModifier that cannot apply yet from Foundry', () => {
  test.each([
    ['a per-line bonus condition', { predicate: ['bonus:slug:mage-armor'], selector: 'ac', value: 1 }],
    ['an armour bonus line by slug', { selector: 'ac', slug: 'explorers-clothing', value: 4 }],
  ])('%s stays', (_case, extra) => {
    const { untranslated } = translated({ key: RuleElementKey.AdjustModifier, mode: 'add', ...extra });

    expect(untranslated).toHaveLength(1);
  });
});

describe('FlatModifier from Foundry', () => {
  test('a selector becomes selectors, a skill or save by its statistic and a domain as it is', () => {
    const { rules, untranslated } = translated({
      key: RuleElementKey.FlatModifier,
      selector: ['diplomacy', 'reflex', 'saving-throw', 'ac'],
      type: 'circumstance',
      value: 2,
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only: an array of rule elements is assignable to readonly unknown[].
    // The wider type lets toEqual take the partial expected literals.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      {
        key: RuleElementKey.FlatModifier,
        selectors: ['skill:diplomacy', 'save:reflex', 'saving-throw', 'ac'],
        type: 'circumstance',
        value: 2,
      },
    ]);
  });

  test('a bare selector is one selector, and an omitted type is untyped', () => {
    const { rules } = translated({ key: RuleElementKey.FlatModifier, selector: 'strike-damage', value: 1 });

    // SAFETY: widening only: an array of rule elements is assignable to readonly unknown[].
    // The wider type lets toEqual take the partial expected literals.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      { key: RuleElementKey.FlatModifier, selectors: ['strike-damage'], type: 'untyped', value: 1 },
    ]);
  });

  test('hideIfDisabled is dropped and the label becomes the display label', () => {
    const { rules } = translated({
      key: RuleElementKey.FlatModifier,
      hideIfDisabled: true,
      label: 'Educate Allies',
      selector: 'perception',
      type: 'status',
      value: 1,
    });

    // SAFETY: widening only: an array of rule elements is assignable to readonly unknown[].
    // The wider type lets toEqual take the partial expected literals.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      {
        key: RuleElementKey.FlatModifier,
        display: { label: 'Educate Allies' },
        selectors: ['perception'],
        type: 'status',
        value: 1,
      },
    ]);
  });

  test.each([
    ['removeAfterRoll', { removeAfterRoll: 'if-enabled' }],
    ['requiresEquipped', { requiresEquipped: false }],
    ['a damage category', { damageType: 'acid', damageCategory: 'splash' }],
    ['a selector built from the item', { selector: '{item|id}-ranged-damage' }],
  ])('%s has no Pioneer meaning yet, so the element is kept for the backlog', (_case, extra) => {
    const raw = { key: RuleElementKey.FlatModifier, selector: 'damage', type: 'status', value: 1, ...extra };
    const { rules, untranslated } = translated(raw);

    // SAFETY: widening only: an array of rule elements is assignable to readonly unknown[].
    // The wider type lets toEqual take the partial expected literals.
    expect(rules as ReadonlyArray<unknown>).toEqual([]);
    expect(untranslated).toEqual([{ entry: ENTRY, key: RuleElementKey.FlatModifier, raw }]);
  });
});

describe('predicates from Foundry', () => {
  test('a misspelt inflicts option is the condition it means', () => {
    const { rules } = translated({
      key: RuleElementKey.FlatModifier,
      predicate: [{ or: ['item:trait:sleep', 'inflicts:paralysis', 'inflicts:immobolized', 'inflicts:prone'] }],
      selector: 'will',
      type: 'status',
      value: 1,
    });

    expect(rules[0]).toMatchObject({
      predicate: [{ or: ['item:trait:sleep', 'inflicts:paralyzed', 'inflicts:immobilized', 'inflicts:prone'] }],
    });
  });

  test('a bare roll option gets a namespace, in compounds and comparisons too', () => {
    const { rules, untranslated } = translated({
      key: RuleElementKey.FlatModifier,
      predicate: [
        'action:make-an-impression',
        'devils-bargain',
        { or: ['poison', { not: 'disease' }] },
        { gte: ['self:level', 5] },
      ],
      selector: 'diplomacy',
      type: 'item',
      value: 2,
    });

    expect(untranslated).toEqual([]);
    expect(rules[0]).toMatchObject({
      predicate: [
        'action:make-an-impression',
        'option:devils-bargain',
        { or: ['option:poison', { not: 'option:disease' }] },
        { gte: ['self:level', 5] },
      ],
    });
  });
});

describe('AdjustModifier from Foundry', () => {
  test('a selector becomes selectors, and the mode and slug stay', () => {
    const { rules, untranslated } = translated({
      key: RuleElementKey.AdjustModifier,
      mode: 'upgrade',
      predicate: ['beastmasters-sigil:major'],
      selector: 'saving-throw',
      slug: 'sigil-bonus',
      value: 2,
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only: an array of rule elements is assignable to readonly unknown[].
    // The wider type lets toEqual take the partial expected literals.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      {
        key: RuleElementKey.AdjustModifier,
        mode: 'upgrade',
        predicate: ['beastmasters-sigil:major'],
        selectors: ['saving-throw'],
        slug: 'sigil-bonus',
        value: 2,
      },
    ]);
  });

  test('suppressing the modifiers of a slug needs no type', () => {
    const { rules } = translated({ key: RuleElementKey.AdjustModifier, selector: 'ac', slug: 'cover', suppress: true });

    // SAFETY: widening only: an array of rule elements is assignable to readonly unknown[].
    // The wider type lets toEqual take the partial expected literals.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      { key: RuleElementKey.AdjustModifier, selectors: ['ac'], slug: 'cover', suppress: true },
    ]);
  });

  test.each([
    ['a type', { type: 'status' }],
    ['maxApplications', { maxApplications: 1 }],
  ])('%s has no Pioneer meaning yet, so the element is kept for the backlog', (_case, extra) => {
    const raw = { key: RuleElementKey.AdjustModifier, mode: 'add', selector: 'ac', value: 1, ...extra };

    expect(translated(raw).untranslated).toEqual([{ entry: ENTRY, key: RuleElementKey.AdjustModifier, raw }]);
  });
});
