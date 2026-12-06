import { describe, expect, test } from 'bun:test';

import { routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteRequestInit } from '@pioneer/shared/server/testing';
import type { AnyElysia } from 'elysia';
import * as z from 'zod';

import { amiri, app, ezren, makePack } from './testing/homebrew-route-fixtures';

const EntryJson = z.object({
  id: z.string(),
  kind: z.string(),
  slug: z.string(),
  name: z.string(),
  archivedAt: z.string().optional(),
});

const ProblemBody = z.object({ message: z.unknown() });

/** Amiri acts unless a request names someone else (`as: undefined` is signed out). */
function actor(init: RouteRequestInit = {}): RouteRequestInit {
  return 'as' in init ? init : { ...init, as: amiri };
}

function webOf(api: AnyElysia): RouteClient {
  const client = routeClient(api);

  return {
    send: async (method, path, init) => client.send(method, path, actor(init)),
    status: async (method, path, init) => client.status(method, path, actor(init)),
    json: async (method, path, init) => client.json(method, path, actor(init)),
  };
}

const rendingStrike = { kind: 'feat', name: 'Rending Strike', level: 1, rarity: 'common', traits: ['fighter'] };

/** Amiri's pack, its entries path and a client over it. */
interface SetUp {
  readonly web: RouteClient;
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const api = app();
  const pack = await makePack(api);

  return { web: webOf(api), path: `/homebrew/packs/${pack.id}/entries` };
}

/** The entry ids a GET on `path` lists. */
async function idsListed(web: RouteClient, path: string): Promise<ReadonlyArray<string>> {
  const { body } = await web.json('GET', path);

  return z
    .array(EntryJson)
    .parse(body)
    .map(({ id }) => id);
}

describe('homebrew entry routes', () => {
  test('the author creates, edits, archives and restores an entry, and the pack lists it', async () => {
    const { web, path } = await setUp();

    const created = await web.json('POST', path, { body: rendingStrike });
    expect(created.status).toBe(200);
    const entry = EntryJson.parse(created.body);
    expect(entry).toMatchObject({ kind: 'feat', slug: 'feat:rending-strike' });

    const edited = await web.json('PATCH', `${path}/${entry.id}`, {
      body: { ...rendingStrike, name: 'Rending Blow' },
    });

    expect(EntryJson.parse(edited.body)).toMatchObject({
      id: entry.id,
      slug: 'feat:rending-strike',
      name: 'Rending Blow',
    });

    await web.status('POST', `${path}/${entry.id}/archive`);
    expect(await idsListed(web, path)).toStrictEqual([]);
    expect(await idsListed(web, `${path}?archived=true`)).toStrictEqual([entry.id]);

    await web.status('POST', `${path}/${entry.id}/restore`);
    expect(await idsListed(web, path)).toStrictEqual([entry.id]);
  });

  test.each([
    ['GET', '', undefined],
    ['POST', '', rendingStrike],
    ['PATCH', '/:entry', rendingStrike],
    ['POST', '/:entry/archive', undefined],
    ['POST', '/:entry/restore', undefined],
  ])('another user gets 404 on %s %s', async (method, suffix, body) => {
    const { web, path } = await setUp();
    const created = await web.json('POST', path, { body: rendingStrike });
    const entry = EntryJson.parse(created.body);

    expect(await web.status(method, path + suffix.replace(':entry', entry.id), { as: ezren, body })).toBe(404);
  });

  test('a name the kind already holds is 409 with a message key', async () => {
    const { web, path } = await setUp();
    await web.status('POST', path, { body: rendingStrike });

    const response = await web.json('POST', path, { body: rendingStrike });

    expect(response.status).toBe(409);
    expect(ProblemBody.parse(response.body).message).toStrictEqual({ key: 'homebrew.entry.slugTaken' });
  });

  test('a level the kind refuses is 422', async () => {
    const { web, path } = await setUp();

    expect(await web.status('POST', path, { body: { ...rendingStrike, level: undefined } })).toBe(422);
  });
});
