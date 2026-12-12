import { TestBed } from '@angular/core/testing';
import {
  addItem,
  carryItem,
  CarryState,
  Character,
  EMPTY_INVENTORY,
  etchRune,
  Hands,
  investItem,
  ItemQuantity,
  ResourcesSpentSchema,
} from '@pioneer/character/domain';
import type { Inventory, InventoryItemId } from '@pioneer/character/domain';
import {
  CharacterBuilder,
  fundamental,
  ITEM_FIXTURE_FILES,
  itemFixtureId,
  runeFixtureId,
} from '@pioneer/character/domain/testing';
import type { ItemFixture, RuneFixture } from '@pioneer/character/domain/testing';
import { ContentLoader } from '@pioneer/rules/data-access';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { FundamentalRune, RuneType } from '@pioneer/rules/sdk';
import type { ActionLine } from '@pioneer/rules/ui';

import { ACTION_STAFF_CONTENT_KINDS } from '../sheet/sheet-actions';
import { statisticInputsOf } from '../sheet/sheet-inputs';
import { sheetItemActions } from '../sheet/sheet-item-actions';
import type { JsonObject } from './json-fixture';
import { provideServerStateTesting } from './provide-server-state-testing';

const HANDS_ONE = Hands.parse(1);

/** What a character carries in a sheet item-action test: the inventory line, its item and what is etched on it. */
export interface Carried {
  readonly id: InventoryItemId;
  readonly fixture: ItemFixture;
  readonly quantity?: number;
  readonly carry?: CarryState;
  /** Property runes etched onto it, over a +1 potency rune. */
  readonly runes?: ReadonlyArray<RuneFixture>;
  /** Whether it is invested, as armour with runes must be to be used. */
  readonly invested?: boolean;
}

export function carrying(...items: ReadonlyArray<Carried>): Character {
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

export async function registryWithItems(): Promise<ContentRegistry> {
  TestBed.configureTestingModule({ providers: provideServerStateTesting([ITEM_FIXTURE_FILES]) });

  return TestBed.inject(ContentLoader).registry(ACTION_STAFF_CONTENT_KINDS);
}

export function listed(
  registry: ContentRegistry,
  character: Character,
  spent: JsonObject = {},
): ReadonlyArray<ActionLine> {
  return sheetItemActions(registry, character, {
    resources: ResourcesSpentSchema.parse(spent),
    turn: undefined,
    inputs: statisticInputsOf(registry, character),
  });
}
