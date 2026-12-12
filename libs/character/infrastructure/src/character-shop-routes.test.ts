import { describe, expect, test } from 'bun:test';

import { CharacterService, InMemoryCharacterRepository } from '@pioneer/character/application';
import { CharacterSheet, CoinsSchema } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { contentId, ContentKind, EntrySlug, PackId } from '@pioneer/rules/sdk';
import type { JsonObject } from '@pioneer/rules/sdk/testing';
import { fixedClock, newId, UserId, Version } from '@pioneer/shared/kernel';
import type { Problem } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { characterRoutes } from './character-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
const rope = contentId(PackId.parse('player-core'), EntrySlug.parse('equipment:rope'));
const climbing = contentId(PackId.parse('player-core'), EntrySlug.parse('kit:climbing'));

function app(): RouteClient {
  const content = fixedContent(
    new ContentPackBuilder()
      .withId('player-core')
      .withAncestry('human')
      .withItem(ContentKind.Equipment, 'rope', { bulk: 'light', price: { coins: { sp: 5 } } })
      .withKit('climbing', { price: { coins: { sp: 8 } }, items: [{ item: rope, quantity: 2 }] })
      .build(),
  );

  const service = new CharacterService(new InMemoryCharacterRepository(), content, fixedClock('2026-10-07T10:00:00Z'));

  const api = new Elysia().use(problemHandler).use(characterRoutes(service, new FakeAuthenticator()));

  return routeClient(api);
}

/** The part of a created character these tests need. */
interface Created {
  readonly id: string;
}

async function create(web: RouteClient, as: UserId): Promise<Created> {
  const body = { name: 'Kyra', ancestry: humanAncestryId };
  const response = await web.send('POST', '/characters', { as, body });

  // SAFETY: Response.json() is typed any.
  // This route's body has the shape its contract gives, and the test reads only the fields named here.
  return (await response.json()) as Created;
}

/** A PATCH body for `edit` at `expectedVersion`. */
function at(edit: JsonObject, expectedVersion = 1): JsonObject {
  return { expectedVersion, patch: edit };
}

/** A PATCH of Amiri's character `id`. */
async function patch(web: RouteClient, id: string, body: JsonObject): Promise<Response> {
  return web.send('PATCH', `/characters/${id}`, { as: amiri, body });
}

/** What the sheet of Amiri's character `id` holds now. */
async function sheetOf(web: RouteClient, id: string): Promise<CharacterSheet> {
  const got = await web.send('GET', `/characters/${id}`, { as: amiri });

  return CharacterSheet.parse(await got.json());
}

const GIFT_ROPE = { field: 'giftItem', item: rope, quantity: 2 };
const SET_ONE_GOLD = { field: 'setCoins', coins: { gp: 1 } };
const BUY_ROPE = { field: 'buyItem', item: rope, quantity: 1 };
const BUY_KIT = { field: 'buyKit', kit: climbing };

describe('character routes: the shop', () => {
  test('a gift adds the item without paying and bumps the version; a stale version is a 409', async () => {
    const web = app();
    const { id } = await create(web, amiri);
    const gifted = await patch(web, id, at(GIFT_ROPE));
    expect(gifted.status).toBe(200);
    const { character } = CharacterSheet.parse(await gifted.json());
    expect(character.version).toBe(Version.parse(2));
    expect(
      character.document.inventory.items.map(({ item, quantity }) => [String(item), Number(quantity)]),
    ).toStrictEqual([[rope, 2]]);
    expect(character.document.inventory.coins).toStrictEqual(CoinsSchema.parse({}));

    const stale = await patch(web, id, at(GIFT_ROPE));
    expect(stale.status).toBe(409);
  });

  test('a purchase pays from the coins with change and bumps the version; a stale version is a 409', async () => {
    const web = app();
    const { id } = await create(web, amiri);
    const coins = await patch(web, id, at(SET_ONE_GOLD));
    expect(coins.status).toBe(200);
    const bought = await patch(web, id, at(BUY_ROPE, 2));
    expect(bought.status).toBe(200);
    const { character } = CharacterSheet.parse(await bought.json());
    expect(character.version).toBe(Version.parse(3));
    expect(character.document.inventory.items.map(({ item }) => String(item))).toStrictEqual([rope]);
    expect(character.document.inventory.coins).toStrictEqual(CoinsSchema.parse({ sp: 5 }));

    const stale = await patch(web, id, at(BUY_ROPE, 2));
    expect(stale.status).toBe(409);
  });

  test('buying for another user’s character is a 404', async () => {
    const web = app();
    const theirs = await create(web, ezren);

    const bought = await patch(web, theirs.id, at(BUY_ROPE));

    expect(bought.status).toBe(404);
  });
});

describe('character routes: kits', () => {
  test('a kit gift adds its items without paying, as giftKit', async () => {
    const web = app();
    const { id } = await create(web, amiri);
    const gifted = await patch(web, id, at({ field: 'giftKit', kit: climbing }));
    expect(gifted.status).toBe(200);
    const { character } = CharacterSheet.parse(await gifted.json());
    expect(
      character.document.inventory.items.map(({ item, quantity }) => [String(item), Number(quantity)]),
    ).toStrictEqual([[rope, 2]]);
    expect(character.document.inventory.coins).toStrictEqual(CoinsSchema.parse({}));
  });

  test('a kit purchase pays its price with change and bumps the version; a stale version is a 409', async () => {
    const web = app();
    const { id } = await create(web, amiri);
    await patch(web, id, at(SET_ONE_GOLD));
    const bought = await patch(web, id, at(BUY_KIT, 2));
    expect(bought.status).toBe(200);
    const { character } = CharacterSheet.parse(await bought.json());
    expect(character.version).toBe(Version.parse(3));
    expect(character.document.inventory.coins).toStrictEqual(CoinsSchema.parse({ sp: 2 }));

    const stale = await patch(web, id, at(BUY_KIT, 2));
    expect(stale.status).toBe(409);
  });
});

/** A purchase the coins do not cover, with the issue the route names. */
interface Unaffordable {
  readonly edit: JsonObject;
  readonly field: string;
  readonly key: string;
}

describe('character routes: what the coins do not cover', () => {
  const unaffordable: ReadonlyArray<readonly [string, Unaffordable]> = [
    ['a purchase', { edit: { ...BUY_ROPE, quantity: 2 }, field: 'quantity', key: 'character.validation.cannotAfford' }],
    ['a kit', { edit: BUY_KIT, field: 'kit', key: 'character.validation.cannotAffordKit' }],
  ];

  test.each(unaffordable)(
    '%s is a 422 on its field, and the character is unchanged',
    async (_name, { edit, field, key }) => {
      const web = app();
      const { id } = await create(web, amiri);
      const refused = await patch(web, id, at(edit));
      expect(refused.status).toBe(422);
      // SAFETY: Response.json() is typed any; a refused request's body is the Problem the problem handler writes.
      const problem = (await refused.json()) as Problem;
      expect(problem.issues).toStrictEqual([{ path: ['patch', field], message: { key } }]);

      const { character } = await sheetOf(web, id);
      expect(character.version).toBe(Version.parse(1));
      expect(character.document.inventory.items).toStrictEqual([]);
    },
  );
});
