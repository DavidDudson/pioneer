import { etchRune, RuneChoice } from '@pioneer/character/domain';
import type { Inventory, InventoryItemId, ItemEntry, RuneEtching } from '@pioneer/character/domain';
import {
  Armoury,
  armoury,
  fundamental,
  ItemFixture,
  itemFixtureContent,
  itemFixtureId,
  lineOf,
  propertyRune,
  RuneFixture,
  runeFixtureContent,
  runeFixtureId,
} from '@pioneer/character/domain/testing';
import { RuleElement } from '@pioneer/rules/rule-elements';
import { ContentId, ContentText, FundamentalRune, RuneType } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import {
  etchedRunes,
  fundamentalRunesFor,
  gradeChoices,
  hasPropertyRoom,
  offerableRuneEntries,
  propertyRuneEntries,
  propertyRuneOptions,
  runeKey,
  runeOfKey,
  transferTargets,
} from './rune-options';

const items = itemFixtureContent();
const content = { items, runes: runeFixtureContent() };
const SWORD = items.get(itemFixtureId(ItemFixture.Longsword));
const ARMOR = items.get(itemFixtureId(ItemFixture.LeatherArmor));
const SHIELD = items.get(itemFixtureId(ItemFixture.SteelShield));
const ROPE = items.get(itemFixtureId(ItemFixture.Rope));
const TONGUE = items.get(itemFixtureId(ItemFixture.FlameTongue));
const compare = (left: string, right: string): number => left.localeCompare(right);

function entryOf(inventory: Inventory, id: InventoryItemId): ItemEntry | undefined {
  return items.get(lineOf(inventory, id).item);
}

/** The armoury with its first longsword at +1 flaming. */
function flamingSword(): Inventory {
  return etchRune(
    etchRune(armoury(), Armoury.Sword, fundamental(FundamentalRune.Potency, 1)),
    Armoury.Sword,
    propertyRune(RuneFixture.Flaming),
  );
}

describe(fundamentalRunesFor, () => {
  it('offers potency and striking on a weapon, potency and resilient on armour, reinforcing on a shield', () => {
    expect(fundamentalRunesFor(SWORD)).toStrictEqual(['potency', 'striking']);
    expect(fundamentalRunesFor(ARMOR)).toStrictEqual(['potency', 'resilient']);
    expect(fundamentalRunesFor(SHIELD)).toStrictEqual(['reinforcing']);
    expect(fundamentalRunesFor(ROPE)).toStrictEqual([]);
  });
});

describe(gradeChoices, () => {
  it('offers every grade, or those above what a specific item comes with', () => {
    expect(gradeChoices(FundamentalRune.Reinforcing, undefined)).toStrictEqual([1, 2, 3, 4, 5, 6]);
    expect(gradeChoices(FundamentalRune.Potency, TONGUE)).toStrictEqual([2, 3, 4]);
  });
});

describe(propertyRuneOptions, () => {
  it("offers the item's kind of property runes it hasn't, by name", () => {
    const inventory = flamingSword();
    const item = lineOf(inventory, Armoury.Sword);
    const offered = propertyRuneOptions(content, { item, entry: entryOf(inventory, Armoury.Sword) }, compare);
    expect(offered.map(({ label }) => label)).toStrictEqual([
      'Animated',
      'Authorized',
      'Bane',
      'Coating',
      'Conducting',
      'Crushing',
      'Energy-vulnerability',
      'Energy-vulnerability-greater',
      'Frost',
      'Holy',
      'Keen',
      'Quickstrike',
      'Shifting',
      'Shock',
      'Spell-reservoir',
      'Unholy',
    ]);
  });

  it('offers nothing for a specific item', () => {
    const item = lineOf(armoury(), Armoury.Tongue);
    const offered = propertyRuneOptions(content, { item, entry: TONGUE }, compare);
    expect(offered).toStrictEqual([]);
  });
});

/** The energy-resistant rune etched for `choice`. */
function resisting(choice: string): RuneEtching {
  return {
    type: RuneType.Property,
    rune: runeFixtureId(RuneFixture.EnergyResistant),
    choice: RuneChoice.parse(choice),
  };
}

/** The armoury with its armour at +2 energy-resistant for fire. */
function fireproofArmor(): Inventory {
  const potent = etchRune(armoury(), Armoury.Armor, fundamental(FundamentalRune.Potency, 2));

  return etchRune(potent, Armoury.Armor, resisting('fire'));
}

describe('a rune made for a choice', () => {
  it('is offered again once etched, while a rune that takes no choice is not', () => {
    const inventory = etchRune(fireproofArmor(), Armoury.Armor, propertyRune(RuneFixture.Shadow));
    const item = lineOf(inventory, Armoury.Armor);
    const offered = propertyRuneOptions(content, { item, entry: entryOf(inventory, Armoury.Armor) }, compare);
    expect(offered.map(({ label }) => label)).toContain('Energy-resistant');
    expect(offered.map(({ label }) => label)).not.toContain('Shadow');
  });

  it('is keyed by its choice, so the same rune etched for two types is two keys', () => {
    expect(runeKey(resisting('fire'))).not.toBe(runeKey(resisting('cold')));
    expect(runeKey(propertyRune(RuneFixture.Flaming))).toBe(`property:${runeFixtureId(RuneFixture.Flaming)}`);
  });
});

describe(offerableRuneEntries, () => {
  const MYTHIC_ID = ContentId.parse('00000000-0000-4000-8000-00000000a001');
  const frost = content.runes.get(runeFixtureId(RuneFixture.Frost));

  if (frost === undefined) {
    throw new Error('the frost rune fixture is missing');
  }

  const mythic = {
    ...frost,
    id: MYTHIC_ID,
    name: ContentText.parse('Mythic'),
    rules: [
      RuleElement.parse({
        key: 'ItemAlteration',
        items: { nodes: [], roots: [] },
        etched: true,
        property: 'potency',
        mode: 'upgrade',
        value: 4,
      }),
    ],
  };

  const withMythic = { ...content, runes: new Map([...content.runes, [MYTHIC_ID, mythic]]) };

  it('offers a rune that takes no slot even when the item is full, and nothing else', () => {
    const inventory = flamingSword();
    const item = lineOf(inventory, Armoury.Sword);
    const slot = { item, entry: entryOf(inventory, Armoury.Sword) };

    expect(hasPropertyRoom(item, slot.entry, withMythic.runes)).toBe(false);
    expect(offerableRuneEntries(withMythic, slot, compare).map(({ id }) => id)).toStrictEqual([MYTHIC_ID]);
  });

  it('offers every rune while the item has room', () => {
    const inventory = etchRune(flamingSword(), Armoury.Sword, fundamental(FundamentalRune.Potency, 2));
    const slot = { item: lineOf(inventory, Armoury.Sword), entry: entryOf(inventory, Armoury.Sword) };

    expect(hasPropertyRoom(slot.item, slot.entry, withMythic.runes)).toBe(true);
    expect(offerableRuneEntries(withMythic, slot, compare)).toStrictEqual(
      propertyRuneEntries(withMythic, slot, compare),
    );
    expect(offerableRuneEntries(withMythic, slot, compare).length).toBeGreaterThan(1);
  });
});

describe(hasPropertyRoom, () => {
  it('has room while there are fewer property runes than the potency grade', () => {
    const inventory = flamingSword();
    expect(hasPropertyRoom(lineOf(inventory, Armoury.Sword), entryOf(inventory, Armoury.Sword), new Map())).toBe(false);
    const roomy = etchRune(inventory, Armoury.Sword, fundamental(FundamentalRune.Potency, 2));
    expect(hasPropertyRoom(lineOf(roomy, Armoury.Sword), entryOf(roomy, Armoury.Sword), new Map())).toBe(true);
  });
});

describe(etchedRunes, () => {
  it('lists the fundamental then property runes etched, keyed for the move form', () => {
    const inventory = flamingSword();
    const etched = etchedRunes(lineOf(inventory, Armoury.Sword), entryOf(inventory, Armoury.Sword));
    const flaming = { type: RuneType.Property, rune: runeFixtureId(RuneFixture.Flaming) };
    expect(etched).toStrictEqual([{ type: RuneType.Fundamental, rune: FundamentalRune.Potency }, flaming]);
    expect(runeOfKey(runeKey(flaming), etched)).toStrictEqual(flaming);
  });
});

describe(transferTargets, () => {
  it('offers the other items of the same kind, not specific ones', () => {
    expect(transferTargets(armoury(), content, Armoury.Sword)).toStrictEqual([Armoury.Bow, Armoury.SpareSword]);
    expect(transferTargets(armoury(), content, Armoury.Rope)).toStrictEqual([]);
  });
});
