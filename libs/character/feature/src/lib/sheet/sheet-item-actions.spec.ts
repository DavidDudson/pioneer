import { TestBed } from '@angular/core/testing';
import {
  activationUseKey,
  addItem,
  carryItem,
  CarryState,
  Character,
  EMPTY_INVENTORY,
  etchRune,
  Hands,
  InventoryItemId,
  investItem,
  ItemQuantity,
  ResourcesSpentSchema,
} from '@pioneer/character/domain';
import type { Inventory } from '@pioneer/character/domain';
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
import type { ContentRegistry } from '@pioneer/rules/elements';
import { ActionStatus } from '@pioneer/rules/engine';
import { FrequencyPeriod, FundamentalRune, RuneType, Slug } from '@pioneer/rules/sdk';
import { ActionResourceKind } from '@pioneer/rules/ui';
import type { ActionLine } from '@pioneer/rules/ui';
import { beforeAll, describe, expect, it } from 'vitest';

import type { JsonObject } from '../testing/json-fixture';
import {
  PREBUILD_TIMEOUT,
  prebuildServerStateTesting,
  provideServerStateTesting,
} from '../testing/provide-server-state-testing';
import { ACTION_STAFF_CONTENT_KINDS } from './sheet-actions';
import { statisticInputsOf } from './sheet-inputs';
import { holdsStaff, sheetItemActions } from './sheet-item-actions';

const POTION = InventoryItemId.parse('11111111-1111-4111-8111-111111111111');
const SWORD = InventoryItemId.parse('44444444-4444-4444-8444-444444444444');
const BOOTS = InventoryItemId.parse('22222222-2222-4222-8222-222222222222');
const ARMOR = InventoryItemId.parse('55555555-5555-4555-8555-555555555555');
const STAFF = InventoryItemId.parse('33333333-3333-4333-8333-333333333333');
const SKIES = Slug.parse('take-to-the-skies');
const GO_INVISIBLE = Slug.parse('go-invisible');
const HANDS_ONE = Hands.parse(1);

interface Carried {
  readonly id: InventoryItemId;
  readonly fixture: ItemFixture;
  readonly quantity?: number;
  readonly carry?: CarryState;
  /** Property runes etched onto it, over a +1 potency rune. */
  readonly runes?: ReadonlyArray<RuneFixture>;
  /** Whether it is invested, as armour with runes must be to be used. */
  readonly invested?: boolean;
}

function carrying(...items: ReadonlyArray<Carried>): Character {
  const built = new CharacterBuilder().build();
  let inventory: Inventory = EMPTY_INVENTORY;

  for (const { id, fixture, quantity = 1, carry = CarryState.Worn, runes = [], invested = false } of items) {
    const added = addItem(inventory, {
      id,
      item: itemFixtureId(fixture),
      quantity: ItemQuantity.parse(quantity),
      container: undefined,
    });

    inventory = carryItem(added, id, carry === CarryState.Held ? { state: carry, hands: HANDS_ONE } : { state: carry });

    if (runes.length > 0) {
      inventory = etchRune(inventory, id, fundamental(FundamentalRune.Potency, 1));
    }

    for (const rune of runes) {
      inventory = etchRune(inventory, id, { type: RuneType.Property, rune: runeFixtureId(rune) });
    }

    if (invested) {
      inventory = investItem(inventory, id, true);
    }
  }

  return new Character({
    document: { ...built.document, inventory },
    version: built.version,
    createdAt: built.createdAt,
    updatedAt: built.updatedAt,
  });
}

async function registryWithItems(): Promise<ContentRegistry> {
  TestBed.configureTestingModule({ providers: provideServerStateTesting([ITEM_FIXTURE_FILES]) });

  return TestBed.inject(ContentLoader).registry(ACTION_STAFF_CONTENT_KINDS);
}

function listed(registry: ContentRegistry, character: Character, spent: JsonObject = {}): ReadonlyArray<ActionLine> {
  return sheetItemActions(registry, character, {
    resources: ResourcesSpentSchema.parse(spent),
    turn: undefined,
    inputs: statisticInputsOf(registry, character),
  });
}

describe(sheetItemActions, () => {
  beforeAll(async () => {
    await prebuildServerStateTesting([ITEM_FIXTURE_FILES]);
  }, PREBUILD_TIMEOUT);

  describe('a consumable', () => {
    it('is a row with its stack as the resource, spent as the item', async () => {
      const registry = await registryWithItems();
      const lines = listed(registry, carrying({ id: POTION, fixture: ItemFixture.HealingPotion, quantity: 2 }));

      expect(lines).toMatchObject([
        {
          name: 'Healing-potion',
          status: ActionStatus.Available,
          resource: { kind: ActionResourceKind.Quantity, current: 2 },
          payment: { consumable: POTION },
          origin: { kind: 'item' },
        },
      ]);
    });

    it('is not listed once dropped', async () => {
      const registry = await registryWithItems();

      const lines = listed(
        registry,
        carrying({ id: POTION, fixture: ItemFixture.HealingPotion, carry: CarryState.Dropped }),
      );

      expect(lines).toStrictEqual([]);
    });
  });

  describe('a rune with a daily activation', () => {
    it('is a row on its weapon with the uses it has left, spent under the weapon and the activation', async () => {
      const registry = await registryWithItems();
      const sword = { id: SWORD, fixture: ItemFixture.Longsword, carry: CarryState.Held, runes: [RuneFixture.Holy] };
      const spent = { uses: { [activationUseKey(SWORD, Slug.parse('holy-healing'))]: 1 } };

      expect(listed(registry, carrying(sword))).toMatchObject([
        {
          name: 'Longsword: Holy Healing',
          status: ActionStatus.Available,
          resource: { kind: ActionResourceKind.Uses, current: 1, max: 1 },
          payment: { use: activationUseKey(SWORD, Slug.parse('holy-healing')) },
        },
      ]);
      expect(listed(registry, carrying(sword), spent)).toMatchObject([
        { status: ActionStatus.Unavailable, resource: { current: 0, max: 1 }, recharge: FrequencyPeriod.Day },
      ]);
    });

    it('is not listed for a weapon with no such rune', async () => {
      const registry = await registryWithItems();

      expect(
        listed(registry, carrying({ id: SWORD, fixture: ItemFixture.Longsword, carry: CarryState.Held })),
      ).toStrictEqual([]);
    });
  });

  describe('an armour rune with an activation', () => {
    const worn = { id: ARMOR, fixture: ItemFixture.LeatherArmor, invested: true };

    it('is a row on its armour with the uses it has left, spent under the armour and the activation', async () => {
      const registry = await registryWithItems();
      const armor = { ...worn, runes: [RuneFixture.Invisibility] };
      const key = activationUseKey(ARMOR, GO_INVISIBLE);

      expect(listed(registry, carrying(armor))).toMatchObject([
        {
          name: 'Leather-armor: Go Invisible',
          status: ActionStatus.Available,
          resource: { kind: ActionResourceKind.Uses, current: 1, max: 1 },
          payment: { use: key },
        },
      ]);
      expect(listed(registry, carrying(armor), { uses: { [key]: 1 } })).toMatchObject([
        { status: ActionStatus.Unavailable, resource: { current: 0, max: 1 }, recharge: FrequencyPeriod.Day },
      ]);
    });

    it('says how many rounds are left while the countdown of an hourly use runs', async () => {
      const registry = await registryWithItems();
      const armor = { ...worn, runes: [RuneFixture.Winged] };
      const key = activationUseKey(ARMOR, SKIES);
      const spent = { uses: { [key]: 1 }, countdowns: { [key]: 42 } };

      expect(listed(registry, carrying(armor), spent)).toMatchObject([
        {
          name: 'Leather-armor: Take to the Skies',
          status: ActionStatus.Unavailable,
          recharge: FrequencyPeriod.Hour,
          reasons: [{ key: 'character.sheet.itemActions.usedThisHour', params: { rounds: 42 } }],
        },
      ]);
    });

    it('is unusable, with the reason, until the armour is invested', async () => {
      const registry = await registryWithItems();
      const armor = { ...worn, invested: false, runes: [RuneFixture.Invisibility] };

      expect(listed(registry, carrying(armor))).toMatchObject([
        { status: ActionStatus.Unavailable, reasons: [{ key: 'character.sheet.itemActions.notInvested' }] },
      ]);
    });
  });

  describe('a rune with an activation that has no frequency', () => {
    it('is a row with its cost and no uses to spend', async () => {
      const registry = await registryWithItems();

      const sword = {
        id: SWORD,
        fixture: ItemFixture.Longsword,
        carry: CarryState.Held,
        runes: [RuneFixture.Animated],
      };

      const [line] = listed(registry, carrying(sword));

      expect(line).toMatchObject({ name: 'Longsword: Set Free', cost: 'two', status: ActionStatus.Available });
      expect(line?.resource).toBeUndefined();
      expect(line?.payment).toBeUndefined();
    });
  });

  describe('an item with a daily activation', () => {
    it('is a row with the uses it has left, spent under the activation key', async () => {
      const registry = await registryWithItems();
      const lines = listed(registry, carrying({ id: BOOTS, fixture: ItemFixture.WingedBoots }));

      expect(lines).toMatchObject([
        {
          name: 'Winged-boots: Take to the Skies',
          cost: 'two',
          status: ActionStatus.Available,
          resource: { kind: ActionResourceKind.Uses, current: 1, max: 1 },
          payment: { use: activationUseKey(BOOTS, SKIES) },
        },
      ]);
    });

    it('is unusable, with the reason, when the day’s uses are spent', async () => {
      const registry = await registryWithItems();
      const spent = { uses: { [activationUseKey(BOOTS, SKIES)]: 1 } };
      const lines = listed(registry, carrying({ id: BOOTS, fixture: ItemFixture.WingedBoots }), spent);

      expect(lines).toMatchObject([
        {
          status: ActionStatus.Unavailable,
          resource: { current: 0, max: 1 },
          reasons: [{ key: 'character.sheet.itemActions.noUses' }],
        },
      ]);
    });

    it('carries the period its uses refresh over once they are spent, and none while some are left', async () => {
      const registry = await registryWithItems();
      const held = carrying({ id: BOOTS, fixture: ItemFixture.WingedBoots });
      const spent = { uses: { [activationUseKey(BOOTS, SKIES)]: 1 } };

      expect(listed(registry, held, spent)).toMatchObject([{ recharge: FrequencyPeriod.Hour }]);
      expect(listed(registry, held)[0]?.recharge).toBeUndefined();
    });

    it('says how many rounds are left while the countdown of an hourly use runs', async () => {
      const registry = await registryWithItems();
      const key = activationUseKey(BOOTS, SKIES);
      const spent = { uses: { [key]: 1 }, countdowns: { [key]: 42 } };
      const lines = listed(registry, carrying({ id: BOOTS, fixture: ItemFixture.WingedBoots }), spent);

      expect(lines).toMatchObject([
        {
          status: ActionStatus.Unavailable,
          reasons: [{ key: 'character.sheet.itemActions.usedThisHour', params: { rounds: 42 } }],
        },
      ]);
    });

    it('is unusable, with the reason, while stowed', async () => {
      const registry = await registryWithItems();

      const lines = listed(
        registry,
        carrying({ id: BOOTS, fixture: ItemFixture.WingedBoots, carry: CarryState.Stowed }),
      );

      expect(lines).toMatchObject([
        { status: ActionStatus.Unavailable, reasons: [{ key: 'character.sheet.itemActions.stowed' }] },
      ]);
    });
  });

  describe('a staff', () => {
    it('gives a row for each spell, with the charges the staff has left', async () => {
      const registry = await registryWithItems();

      const lines = listed(registry, carrying({ id: STAFF, fixture: ItemFixture.FireStaff, carry: CarryState.Held }), {
        staff: { [STAFF]: { max: 4, spent: 1 } },
      });

      expect(lines.length).toBeGreaterThan(0);

      for (const line of lines) {
        expect(line.resource).toStrictEqual({ kind: ActionResourceKind.Charges, current: 3, max: 4 });
        expect(line.payment?.staff?.item).toBe(STAFF);
      }
    });

    it('is unusable, with the reason, when it is not the staff prepared for the day', async () => {
      const registry = await registryWithItems();
      const lines = listed(registry, carrying({ id: STAFF, fixture: ItemFixture.FireStaff, carry: CarryState.Held }));

      expect(lines.length).toBeGreaterThan(0);

      for (const line of lines) {
        expect(line).toMatchObject({
          status: ActionStatus.Unavailable,
          resource: { current: 0 },
          reasons: [{ key: 'character.sheet.itemActions.notPrepared' }],
        });
      }
    });
  });

  describe(holdsStaff, () => {
    it('is true for a character holding a staff, so its spells are loaded', async () => {
      const registry = await registryWithItems();

      expect(
        holdsStaff(registry, carrying({ id: STAFF, fixture: ItemFixture.FireStaff, carry: CarryState.Held })),
      ).toBe(true);
    });

    it('is false for a character with no staff, so the spells are not loaded', async () => {
      const registry = await registryWithItems();

      expect(holdsStaff(registry, carrying({ id: POTION, fixture: ItemFixture.HealingPotion }))).toBe(false);
      expect(holdsStaff(registry, carrying())).toBe(false);
    });
  });
});
