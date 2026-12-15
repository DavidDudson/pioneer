import { TestBed } from '@angular/core/testing';
import {
  activationUseKey,
  addItem,
  Boundary,
  Character,
  EMPTY_INVENTORY,
  etchRune,
  InventoryItemId,
  investItem,
  ItemQuantity,
  ResourcesSpentSchema,
} from '@pioneer/character/domain';
import {
  CharacterBuilder,
  fundamental,
  ITEM_FIXTURE_FILES,
  ItemFixture,
  itemFixtureId,
  RuneFixture,
  runeFixtureId,
} from '@pioneer/character/domain/testing';
import { ContentLoader } from '@pioneer/rules/data-access';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { FundamentalRune, RuneType, Slug } from '@pioneer/rules/sdk';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  PREBUILD_TIMEOUT,
  prebuildServerStateTesting,
  provideServerStateTesting,
} from '../testing/provide-server-state-testing';
import { countedViews, resettableUses } from './sheet-counted';
import { EQUIPMENT_CONTENT_KINDS } from './sheet-equipment';

const BOOTS = InventoryItemId.parse('88888888-8888-4888-8888-888888888888');
const ARMOR = InventoryItemId.parse('99999999-9999-4999-8999-999999999999');
const SKIES = Slug.parse('take-to-the-skies');
const GO_INVISIBLE = Slug.parse('go-invisible');

function wearingBoots(quantity: number): Character {
  const built = new CharacterBuilder().build();

  const inventory = addItem(EMPTY_INVENTORY, {
    id: BOOTS,
    item: itemFixtureId(ItemFixture.WingedBoots),
    quantity: ItemQuantity.parse(quantity),
    container: undefined,
  });

  return new Character({
    document: { ...built.document, inventory },
    version: built.version,
    createdAt: built.createdAt,
    updatedAt: built.updatedAt,
  });
}

/** A character in leather armour with a +1 potency rune and an invisibility rune etched onto it. */
function wearingInvisibleArmor(): Character {
  const built = new CharacterBuilder().build();

  let inventory = addItem(EMPTY_INVENTORY, {
    id: ARMOR,
    item: itemFixtureId(ItemFixture.LeatherArmor),
    quantity: ItemQuantity.parse(1),
    container: undefined,
  });

  inventory = etchRune(inventory, ARMOR, fundamental(FundamentalRune.Potency, 1));
  inventory = etchRune(inventory, ARMOR, { type: RuneType.Property, rune: runeFixtureId(RuneFixture.Invisibility) });
  inventory = investItem(inventory, ARMOR, true);

  return new Character({
    document: { ...built.document, inventory },
    version: built.version,
    createdAt: built.createdAt,
    updatedAt: built.updatedAt,
  });
}

async function registryWithItems(): Promise<ContentRegistry> {
  TestBed.configureTestingModule({ providers: provideServerStateTesting([ITEM_FIXTURE_FILES]) });

  return TestBed.inject(ContentLoader).registry(EQUIPMENT_CONTENT_KINDS);
}

describe(countedViews, () => {
  beforeAll(async () => {
    await prebuildServerStateTesting([ITEM_FIXTURE_FILES]);
  }, PREBUILD_TIMEOUT);

  it('lists an item activation with its uses left and the boundary it comes back on', async () => {
    const registry = await registryWithItems();
    const key = activationUseKey(BOOTS, SKIES);

    const fresh = countedViews(registry, wearingBoots(1), ResourcesSpentSchema.parse({}));
    const spent = countedViews(registry, wearingBoots(1), ResourcesSpentSchema.parse({ uses: { [key]: 1 } }));

    expect(fresh.uses).toMatchObject([
      { key, name: 'Winged-boots: Take to the Skies', current: 1, max: 1, boundary: Boundary.Rest },
    ]);
    expect(spent.uses).toMatchObject([{ key, current: 0, max: 1 }]);
  });

  it('lists an armour rune activation with its uses left, named by the armour', async () => {
    const registry = await registryWithItems();
    const key = activationUseKey(ARMOR, GO_INVISIBLE);

    const fresh = countedViews(registry, wearingInvisibleArmor(), ResourcesSpentSchema.parse({}));
    const spent = countedViews(registry, wearingInvisibleArmor(), ResourcesSpentSchema.parse({ uses: { [key]: 1 } }));

    expect(fresh.uses).toMatchObject([{ key, name: 'Leather-armor: Go Invisible', current: 1, max: 1 }]);
    expect(spent.uses).toMatchObject([{ key, current: 0, max: 1 }]);
  });

  it('carries what activating the item costs, for the sheet to spend', async () => {
    const registry = await registryWithItems();

    const views = countedViews(registry, wearingBoots(1), ResourcesSpentSchema.parse({}));

    expect(views.uses[0]?.activation).toMatchObject({ item: itemFixtureId(ItemFixture.WingedBoots), cost: 'two' });
  });

  it('gives a line of several items a use each', async () => {
    const registry = await registryWithItems();

    const views = countedViews(registry, wearingBoots(3), ResourcesSpentSchema.parse({}));

    expect(views.uses).toMatchObject([{ current: 3, max: 3 }]);
  });

  it('lists the uses spent of a frequency a rest or a Reset gives back, with the rounds its countdown has left', async () => {
    const registry = await registryWithItems();
    const key = activationUseKey(BOOTS, SKIES);
    const spent = ResourcesSpentSchema.parse({ uses: { [key]: 1 }, countdowns: { [key]: 42 } });

    expect(resettableUses(registry, wearingBoots(1), spent)).toMatchObject([{ key, current: 0, max: 1, rounds: 42 }]);
  });

  it('lists nothing while every use is held', async () => {
    const registry = await registryWithItems();

    expect(resettableUses(registry, wearingBoots(1), ResourcesSpentSchema.parse({}))).toStrictEqual([]);
  });
});
