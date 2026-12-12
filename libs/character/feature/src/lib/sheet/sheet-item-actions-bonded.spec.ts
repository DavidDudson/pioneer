import { TestBed } from '@angular/core/testing';
import {
  activationUseKey,
  addItem,
  bondItem,
  carryItem,
  Character,
  EMPTY_INVENTORY,
  InventoryItemId,
  ItemQuantity,
  ResourcesSpentSchema,
  STOWED,
} from '@pioneer/character/domain';
import type { Carry } from '@pioneer/character/domain';
import { CharacterBuilder, ITEM_FIXTURE_FILES, ItemFixture, itemFixtureId } from '@pioneer/character/domain/testing';
import { ContentLoader } from '@pioneer/rules/data-access';
import { ActionStatus } from '@pioneer/rules/engine';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { Slug } from '@pioneer/rules/sdk';
import type { ActionLine } from '@pioneer/rules/ui';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  PREBUILD_TIMEOUT,
  prebuildServerStateTesting,
  provideServerStateTesting,
} from '../testing/provide-server-state-testing';
import { ACTION_STAFF_CONTENT_KINDS } from './sheet-actions';
import { statisticInputsOf } from './sheet-inputs';
import { sheetItemActions } from './sheet-item-actions';

const MIRROR = InventoryItemId.parse('66666666-6666-4666-8666-666666666666');
const SCRY = Slug.parse('scry');
const DROPPED: Carry = { state: 'dropped' };

/** A character with the bonded mirror in `carry`, bonded to them when `bonded`. */
function withMirror(carry: Carry, bonded: boolean): Character {
  const built = new CharacterBuilder().build();

  const added = addItem(EMPTY_INVENTORY, {
    id: MIRROR,
    item: itemFixtureId(ItemFixture.BondedMirror),
    quantity: ItemQuantity.parse(1),
    container: undefined,
  });

  const carried = carryItem(added, MIRROR, carry);
  const inventory = bonded ? bondItem(carried, MIRROR, built.id) : carried;

  return new Character({
    document: { ...built.document, inventory },
    version: built.version,
    createdAt: built.createdAt,
    updatedAt: built.updatedAt,
  });
}

async function listed(character: Character): Promise<ReadonlyArray<ActionLine>> {
  TestBed.configureTestingModule({ providers: provideServerStateTesting([ITEM_FIXTURE_FILES]) });
  const registry: ContentRegistry = await TestBed.inject(ContentLoader).registry(ACTION_STAFF_CONTENT_KINDS);

  return sheetItemActions(registry, character, {
    resources: ResourcesSpentSchema.parse({}),
    turn: undefined,
    inputs: statisticInputsOf(registry, character),
  });
}

describe('the actions of a bonded item', () => {
  beforeAll(async () => {
    await prebuildServerStateTesting([ITEM_FIXTURE_FILES]);
  }, PREBUILD_TIMEOUT);

  it.each([STOWED, DROPPED])('are usable by the character it is bonded to while %o', async (carry) => {
    await expect(listed(withMirror(carry, true))).resolves.toMatchObject([
      {
        name: 'Bonded-mirror: Scry',
        status: ActionStatus.Available,
        payment: { use: activationUseKey(MIRROR, SCRY) },
      },
    ]);
  });

  it('are unusable, with the reason, while stowed for a character it is not bonded to', async () => {
    await expect(listed(withMirror(STOWED, false))).resolves.toMatchObject([
      { status: ActionStatus.Unavailable, reasons: [{ key: 'character.sheet.itemActions.stowed' }] },
    ]);
  });
});
