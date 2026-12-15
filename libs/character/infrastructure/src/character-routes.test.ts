import { describe, expect, test } from 'bun:test';

import {
  CharacterService,
  InMemoryCharacterRepository,
  InMemoryCharacterVariantRepository,
  InMemoryPathbuilderExportFetcher,
  PathbuilderExportService,
  PathbuilderImportService,
} from '@pioneer/character/application';
import { CharacterSheet, ClearedPick, PatchedCharacterSheet } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { briarRoseExport, mordredExport } from '@pioneer/interop/pathbuilder/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { contentId, ContentKind, EntrySlug, PackId } from '@pioneer/rules/sdk';
import type { JsonObject } from '@pioneer/rules/sdk/testing';
import { FIRST_VERSION, fixedClock, newId, UserId, Version } from '@pioneer/shared/kernel';
import type { Problem } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteRequestInit } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import type { AnyElysia } from 'elysia';

import { characterRoutes } from './character-routes';
import { pathbuilderImportRoutes } from './pathbuilder-import-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

function app(): AnyElysia {
  const content = fixedContent(
    new ContentPackBuilder()
      .withId('player-core')
      .withAncestry('human')
      .withItem(ContentKind.Equipment, 'rope', { bulk: 'light', price: { coins: { sp: 5 } } })
      .build(),
  );

  const clock = fixedClock('2026-10-07T10:00:00Z');
  const repository = new InMemoryCharacterRepository();
  const service = new CharacterService(repository, content, clock);
  const variants = new InMemoryCharacterVariantRepository();
  const importer = new PathbuilderImportService({ characters: repository, content, variants }, clock);
  const exports = new PathbuilderExportService(new InMemoryPathbuilderExportFetcher());
  const auth = new FakeAuthenticator();

  return new Elysia()
    .use(problemHandler)
    .use(characterRoutes(service, auth))
    .use(pathbuilderImportRoutes({ importer, exports }, auth));
}

/** A client that acts as `as` unless a request says otherwise; `as: undefined` sends signed out. */
function signedIn(api: AnyElysia, as: UserId = amiri): RouteClient {
  const client = routeClient(api);

  return {
    send: async (method, path, init) => client.send(method, path, { as, ...init }),
    status: async (method, path, init) => client.status(method, path, { as, ...init }),
    json: async (method, path, init) => client.json(method, path, { as, ...init }),
  };
}

/** The part of a created character these tests need. */
interface Created {
  readonly id: string;
}

async function create(web: RouteClient, name: string, as: UserId = amiri): Promise<Created> {
  const response = await web.send('POST', '/characters', { as, body: { name, ancestry: humanAncestryId } });

  // SAFETY: Response.json() is typed any.
  // This route's body has the shape its contract gives, and the test reads only the fields named here.
  return (await response.json()) as Created;
}

/** The Problem a refused request's body carries. */
async function problemOf(response: Response): Promise<Problem> {
  // SAFETY: Response.json() is typed any; a refused request's body is the Problem the problem handler writes.
  return (await response.json()) as Problem;
}

/** A PATCH body at `expectedVersion` 1 unless given. */
function patchBody(patch: JsonObject, expectedVersion = 1): RouteRequestInit {
  return { body: { expectedVersion, patch } };
}

const LEVEL_FIVE = { field: 'level', value: 5 };

describe('character routes', () => {
  test('create, patch, conflict', async () => {
    const web = signedIn(app());

    const created = await web.send('POST', '/characters', { body: { name: 'Ezren', ancestry: humanAncestryId } });

    expect(created.status).toBe(200);
    // SAFETY: Response.json() is typed any.
    // This route's body has the shape its contract gives, and the test reads only the fields named here.
    const character = (await created.json()) as { id: string; version: number; ownerId: string; createdAt: string };
    expect(character.version).toBe(1);
    expect(character.ownerId).toBe(amiri);
    expect(character.createdAt).toBe('2026-10-07T10:00:00.000Z');

    const patched = await web.send('PATCH', `/characters/${character.id}`, patchBody(LEVEL_FIVE));
    const level: number = CharacterSheet.parse(await patched.json()).character.level;
    expect(level).toBe(5);

    const stale = await web.send('PATCH', `/characters/${character.id}`, patchBody(LEVEL_FIVE));
    expect(stale.status).toBe(409);
    expect(stale.headers.get('content-type')).toContain('application/problem+json');
    const conflict = await problemOf(stale);
    expect(conflict.message).toStrictEqual({ key: 'problem.versionConflict' });
  });

  test('a read comes back as the sheet: the character and its slots, each with its status', async () => {
    const web = signedIn(app());
    const { id } = await create(web, 'Kyra');
    const got = await web.send('GET', `/characters/${id}`);
    expect(got.status).toBe(200);
    const { character, slots } = CharacterSheet.parse(await got.json());
    const name: string = character.name;
    const read: Array<Array<string>> = slots.slice(0, 4).map(({ key, status }) => [key, status]);
    expect(name).toBe('Kyra');
    expect(read).toStrictEqual([
      ['ancestry', 'filled'],
      ['heritage', 'open'],
      ['background', 'open'],
      ['class', 'open'],
    ]);
  });

  test('picking another ancestry clears a heritage of the old one, in the same write, and reports it', async () => {
    const pack = new ContentPackBuilder()
      .withId('player-core')
      .withAncestry('human')
      .withAncestry('elf')
      .withHeritage('skilled-human', 'human');

    const service = new CharacterService(
      new InMemoryCharacterRepository(),
      fixedContent(pack.build()),
      fixedClock('2026-10-07T10:00:00Z'),
    );

    const api = new Elysia().use(problemHandler).use(characterRoutes(service, new FakeAuthenticator()));
    const web = signedIn(api);
    const { id } = await create(web, 'Kyra');

    const select = async (version: number, slot: string, selection: string): Promise<Response> =>
      web.send('PATCH', `/characters/${id}`, patchBody({ field: 'selectSlot', slot, selection }, version));

    const skilledHuman = pack.idOf(ContentKind.Heritage, 'skilled-human');

    const heritagePicked = await select(1, 'heritage', skilledHuman);
    const withHeritage = PatchedCharacterSheet.parse(await heritagePicked.json());
    expect(withHeritage.cleared).toEqual([]);
    expect(withHeritage.slots[1]).toMatchObject({ key: 'heritage', status: 'filled', selectionName: 'Skilled-human' });

    const asElf = await select(2, 'ancestry', pack.idOf(ContentKind.Ancestry, 'elf'));
    expect(asElf.status).toBe(200);
    const { character, slots, cleared } = PatchedCharacterSheet.parse(await asElf.json());
    expect(character.version).toBe(Version.parse(3));
    expect(Object.keys(character.document.build.choices)).not.toContain('heritage');
    expect(slots[1]).toMatchObject({ key: 'heritage', status: 'open' });
    expect(cleared).toStrictEqual([
      ClearedPick.parse({ key: 'heritage', selection: skilledHuman, selectionName: 'Skilled-human' }),
    ]);
  });

  test('invalid body is 422', async () => {
    const response = await signedIn(app()).send('POST', '/characters', { body: { name: '' } });
    expect(response.status).toBe(422);
    const problem = await problemOf(response);
    expect(problem.message).toStrictEqual({ key: 'problem.validation' });
    expect(problem.issues).toContainEqual({
      path: ['name'],
      message: { key: 'validation.tooSmall', params: { origin: 'string', minimum: 1 } },
    });
  });

  test('an item no loaded pack has is a 422 on the patch item, and the character is unchanged', async () => {
    const web = signedIn(app());
    const { id } = await create(web, 'Kyra');

    const response = await web.send(
      'PATCH',
      `/characters/${id}`,
      patchBody({ field: 'giftItem', item: newId(), quantity: 1 }),
    );

    expect(response.status).toBe(422);
    const { issues } = await problemOf(response);
    expect(issues).toStrictEqual([{ path: ['patch', 'item'], message: { key: 'character.validation.unknownItem' } }]);
    const got = await web.send('GET', `/characters/${id}`);
    expect(CharacterSheet.parse(await got.json()).character.version).toBe(FIRST_VERSION);
  });

  test('an item held in three hands is a 422 on its carry', async () => {
    const web = signedIn(app());
    const { id } = await create(web, 'Kyra');
    const carry = { state: 'held', hands: 3 };

    const response = await web.send(
      'PATCH',
      `/characters/${id}`,
      patchBody({ field: 'carryItem', id: newId(), carry }),
    );

    expect(response.status).toBe(422);
    const { issues } = await problemOf(response);
    expect(issues?.map(({ path }) => path)).toContainEqual(['patch', 'carry', 'hands']);
  });
});

/** A request sent with no signed-in user. */
interface SignedOut extends RouteRequestInit {
  readonly method: string;
  readonly path: string;
}

describe('character routes without a signed-in user', () => {
  const web = routeClient(app());
  const id = newId();
  const level = patchBody({ field: 'level', value: 2 });

  const cases: ReadonlyArray<readonly [string, SignedOut]> = [
    ['list', { method: 'GET', path: '/characters' }],
    ['get', { method: 'GET', path: `/characters/${id}` }],
    ['create', { method: 'POST', path: '/characters', body: { name: 'Kyra', ancestry: humanAncestryId } }],
    ['patch', { method: 'PATCH', path: `/characters/${id}`, ...level }],
    // Authentication comes before decoding: bad input never turns a 401 into a 422.
    ['list with an unknown sort', { method: 'GET', path: '/characters?sort=password' }],
    ['get with a malformed id', { method: 'GET', path: '/characters/not-a-uuid' }],
    ['create with an empty body', { method: 'POST', path: '/characters', body: {} }],
    ['Pathbuilder import', { method: 'POST', path: '/characters/import/pathbuilder', body: mordredExport }],
  ];

  test.each(cases)('%s is a 401 problem', async (_name, { method, path, ...init }) => {
    const response = await web.send(method, path, init);
    expect(response.status).toBe(401);
    expect(response.headers.get('content-type')).toContain('application/problem+json');
    const problem = await problemOf(response);
    expect(problem.type).toBe('unauthorized');
    expect(problem.message).toStrictEqual({ key: 'problem.unauthorized' });
  });
});

describe('character routes across users', () => {
  test('another user’s character is a 404 to get and to patch, and absent from the list', async () => {
    const api = app();
    const web = signedIn(api);
    const theirs = await create(web, 'Seelah', ezren);
    await create(web, 'Kyra');

    const got = await web.send('GET', `/characters/${theirs.id}`);
    expect(got.status).toBe(404);
    const refused = await problemOf(got);
    expect(refused.message).toStrictEqual({ key: 'problem.notFound' });

    const rope = contentId(PackId.parse('player-core'), EntrySlug.parse('equipment:rope'));
    const gift = patchBody({ field: 'giftItem', item: rope, quantity: 1 });
    expect(await web.status('PATCH', `/characters/${theirs.id}`, patchBody(LEVEL_FIVE))).toBe(404);
    expect(await web.status('PATCH', `/characters/${theirs.id}`, gift)).toBe(404);

    const listed = await web.send('GET', '/characters');

    // SAFETY: Response.json() is typed any.
    // This route's body has the shape its contract gives, and the test reads only the fields named here.
    const names = ((await listed.json()) as { items: Array<{ name: string }> }).items.map(
      (character) => character.name,
    );

    expect(names).toStrictEqual(['Kyra']);
  });
});

describe('character list query', () => {
  test.each([
    ['an enumerated sort and direction', '/characters?sort=name&direction=desc', 200],
    ['a raw column as the sort', '/characters?sort=password', 422],
    ['a filter expression', '/characters?where=1%3D1', 422],
  ])('%s is a %d', async (_name, path, status) => {
    expect(await signedIn(app()).status('GET', path)).toBe(status);
  });
});

describe('Pathbuilder import route', () => {
  const path = '/characters/import/pathbuilder';

  test('creates the character and returns it with the import report', async () => {
    const web = signedIn(app());
    const response = await web.send('POST', path, { body: mordredExport });
    expect(response.status).toBe(200);

    // SAFETY: Response.json() is typed any.
    // This route's body has the shape its contract gives, and the test reads only the fields named here.
    const { character, report } = (await response.json()) as {
      character: { id: string; name: string; level: number; ownerId: string; version: number };
      report: { unmatched: Array<{ kind: string }> };
    };

    expect(character).toMatchObject({ name: 'Mordred (Dual Class)', level: 12, ownerId: amiri, version: 1 });
    expect(report.unmatched.map((group) => group.kind)).toContain('heritage');

    const got = await web.send('GET', `/characters/${character.id}`);
    expect(CharacterSheet.parse(await got.json()).character.ancestry).toBe(humanAncestryId);
  });

  test('an ancestry that is not loaded is a 422 naming it, and nothing is created', async () => {
    const web = signedIn(app());
    const response = await web.send('POST', path, { body: briarRoseExport });
    expect(response.status).toBe(422);
    const { issues } = await problemOf(response);
    expect(issues).toStrictEqual([
      {
        path: ['build', 'ancestry'],
        message: { key: 'character.validation.unmatchedAncestry', params: { ancestry: 'Goloma' } },
      },
    ]);
    const listed = await web.send('GET', '/characters');
    // SAFETY: Response.json() is typed any.
    // This route's body has the shape its contract gives, and the test reads only the fields named here.
    expect(((await listed.json()) as { items: Array<unknown> }).items).toStrictEqual([]);
  });

  test.each([
    ['a malformed export', { build: { name: 'Nobody' } }, 'character.import.problem.malformed'],
    ['success: false', { ...mordredExport, success: false }, 'character.import.problem.exportFailed'],
  ])('%s is a 422 with the problem first', async (_name, body, key) => {
    const response = await signedIn(app()).send('POST', path, { body });
    expect(response.status).toBe(422);
    const { issues } = await problemOf(response);
    expect(issues?.[0]).toStrictEqual({ path: [], message: { key } });
  });
});
