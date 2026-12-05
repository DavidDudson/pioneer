import { describe, expect, test } from 'bun:test';

import { ContentId, RuleElementKey } from '@pioneer/rules/sdk';

import type { Fields } from './translate-choice-reads';
import { translateRules } from './translate-rules';
import type { RuleTranslation } from './translate-rules';

const ENTRY = ContentId.parse('00000000-0000-5000-8000-000000000000');

function translated(raw: Fields): RuleTranslation {
  return translateRules(ENTRY, [raw], { lang: {}, values: { item: 'Oath of the Avenger' } });
}

describe('ItemAlteration from Foundry', () => {
  test('an item type and the item statements of the predicate are the items it reaches', () => {
    const { rules, untranslated } = translated({
      itemType: 'spell',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      predicate: ['item:slug:lay-on-hands', 'oath-of-the-avenger'],
      property: 'traits',
      value: 'spirit',
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only: an array of rule elements is assignable to readonly unknown[].
    // The wider type lets toEqual take the partial expected literals.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      {
        items: ['item:type:spell', 'item:slug:lay-on-hands'],
        key: RuleElementKey.ItemAlteration,
        mode: 'add',
        predicate: ['option:oath-of-the-avenger'],
        property: 'traits',
        value: 'spirit',
      },
    ]);
  });

  test('a trait removed and a number added', () => {
    const removed = translated({
      itemType: 'spell',
      key: RuleElementKey.ItemAlteration,
      mode: 'remove',
      property: 'traits',
      value: 'vitality',
    });

    const hardness = translated({
      itemType: 'shield',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      predicate: ['item:equipped'],
      property: 'hardness',
      value: 5,
    });

    expect(removed.untranslated).toEqual([]);
    expect(hardness.untranslated).toEqual([]);
    // SAFETY: widening only: an array of rule elements is assignable to readonly unknown[].
    // The wider type lets toEqual take the partial expected literals.
    expect(hardness.rules as ReadonlyArray<unknown>).toEqual([
      {
        items: ['item:type:shield', 'item:equipped'],
        key: RuleElementKey.ItemAlteration,
        mode: 'add',
        property: 'hardness',
        value: 5,
      },
    ]);
  });

  test('an alteration of the item that holds it, a property with no number (a recovery DC), and a value from a pick stay', () => {
    const own = translated({
      itemId: '{item|id}',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      property: 'traits',
      value: 'reach',
    });

    const text = translated({
      itemType: 'feat',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      property: 'pd-recovery-dc',
      value: 10,
    });

    const picked = translated({
      itemType: 'weapon',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      property: 'traits',
      value: '{actor|class.slug}',
    });

    expect([own, text, picked].map(({ rules }) => rules)).toEqual([[], [], []]);
    expect([own, text, picked].map(({ untranslated }) => untranslated.length)).toEqual([1, 1, 1]);
  });
});

describe('ItemAlteration of other-tags from Foundry', () => {
  test.each(['add', 'remove'])('a tag %sed on the weapons it reaches is translated', (mode) => {
    const { rules, untranslated } = translated({
      itemType: 'weapon',
      key: RuleElementKey.ItemAlteration,
      mode,
      predicate: ['item:slug:longsword'],
      property: 'other-tags',
      value: 'starlit-sentinel-weapon',
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only: an array of rule elements is assignable to readonly unknown[].
    // The wider type lets toEqual take the partial expected literals.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      {
        items: ['item:type:weapon', 'item:slug:longsword'],
        key: RuleElementKey.ItemAlteration,
        mode,
        property: 'other-tags',
        value: 'starlit-sentinel-weapon',
      },
    ]);
  });
});

describe('ItemAlteration of other properties from Foundry', () => {
  test('a tag named after what it belongs to keeps its colon', () => {
    const { rules, untranslated } = translated({
      itemType: 'spell',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      predicate: ['item:slug:mindlink', 'spellcasting:innate'],
      property: 'other-tags',
      value: 'ancestral-spell:fleshwarp',
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only, so toEqual takes the partial expected literal.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      expect.objectContaining({ property: 'other-tags', value: 'ancestral-spell:fleshwarp' }),
    ]);
  });

  test.each([
    ['runes-potency', 'potency'],
    ['runes-striking', 'striking'],
    ['runes-resilient', 'resilient'],
  ])('%s upgrades the item number %s on the items it reaches', (property, number) => {
    const { rules, untranslated } = translated({
      itemType: 'weapon',
      key: RuleElementKey.ItemAlteration,
      mode: 'upgrade',
      predicate: ['item:slug:lions-head'],
      property,
      value: 1,
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only, so toEqual takes the partial expected literal.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      {
        items: ['item:type:weapon', 'item:slug:lions-head'],
        key: RuleElementKey.ItemAlteration,
        mode: 'upgrade',
        property: number,
        value: 1,
      },
    ]);
  });

  test('a rune grade of an item picked by the player stays', () => {
    const { rules, untranslated } = translated({
      itemId: '{item|flags.system.rulesSelections.item}',
      key: RuleElementKey.ItemAlteration,
      mode: 'upgrade',
      property: 'runes-potency',
      value: 1,
    });

    expect(rules).toEqual([]);
    expect(untranslated).toHaveLength(1);
  });

  test('the size of an area is a number of the spells it reaches', () => {
    const { rules, untranslated } = translated({
      itemType: 'spell',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      predicate: ['item:rank:1', 'wand-of-widening', { or: ['item:area:type:cone', 'item:area:type:line'] }],
      property: 'area-size',
      value: 5,
    });

    expect(untranslated).toEqual([]);
    // SAFETY: widening only, so toEqual takes the partial expected literal.
    expect(rules as ReadonlyArray<unknown>).toEqual([
      expect.objectContaining({ property: 'area-size', mode: 'add', value: 5, predicate: ['option:wand-of-widening'] }),
    ]);
  });

  test('a description added is its text blocks as rich text, in order', () => {
    const { rules, untranslated } = translated({
      itemType: 'feat',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      predicate: ['item:slug:nanite-surge'],
      property: 'description',
      value: [{ text: 'First.' }, { text: 'Second.' }],
    });

    expect(untranslated).toEqual([]);
    expect(rules).toHaveLength(1);
    // SAFETY: widening only, so toEqual takes the partial expected literal.
    expect((rules as ReadonlyArray<unknown>)[0]).toEqual(
      expect.objectContaining({ mode: 'add', property: 'description', value: [expect.anything(), expect.anything()] }),
    );
  });

  test('a description block that holds only an embed stays', () => {
    const { rules, untranslated } = translated({
      itemType: 'equipment',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      property: 'description',
      value: [{ text: '@Embed[Compendium.pf2e.classfeatures.Item.84GDSAXaMKMTg2IT inline]' }],
    });

    expect(rules).toEqual([]);
    expect(untranslated).toHaveLength(1);
  });

  test('a description with a plain block and an embed-only block stays, so no text is lost', () => {
    const { rules, untranslated } = translated({
      itemType: 'equipment',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      property: 'description',
      value: [{ text: 'More.' }, { text: '@Embed[Compendium.pf2e.classfeatures.Item.84GDSAXaMKMTg2IT inline]' }],
    });

    expect(rules).toEqual([]);
    expect(untranslated).toHaveLength(1);
  });

  test('a description block with a predicate or a divider stays', () => {
    const { rules, untranslated } = translated({
      itemType: 'feat',
      key: RuleElementKey.ItemAlteration,
      mode: 'add',
      property: 'description',
      value: [
        { predicate: ['bard'], text: 'More.' },
        { divider: true, text: 'More.' },
      ],
    });

    expect(rules).toEqual([]);
    expect(untranslated).toHaveLength(1);
  });
});
