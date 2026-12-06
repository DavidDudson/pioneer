import { describe, expect, test } from 'bun:test';

import { InMemoryDependencyUsageDirectory, InMemoryPackEnablementDirectory } from '@pioneer/homebrew/application';
import { CreateHomebrewPackBody } from '@pioneer/homebrew/domain';
import { ContentPackId } from '@pioneer/rules/sdk';
import { routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteRequestInit } from '@pioneer/shared/server/testing';
import type { AnyElysia } from 'elysia';
import * as z from 'zod';

import {
  amiri,
  app,
  coreDependency,
  dependenciesPath,
  ezren,
  makePack,
  playerCore,
  shareWithAll,
  visibilityPath,
} from './testing/homebrew-route-fixtures';

const ProblemBody = z.object({ message: z.unknown() });

const DependencyRow = z.object({ title: z.string(), official: z.boolean() });
const CandidateRow = z.object({ title: z.string() });

const DependenciesBody = z.object({
  dependencies: z.array(DependencyRow),
  candidates: z.array(CandidateRow),
});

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

/** Amiri's pack: a client, and the paths of its dependencies, one dependency and visibility. */
interface SetUp {
  readonly web: RouteClient;
  readonly path: string;
  readonly removal: string;
  readonly visibility: string;
}

async function setUp(api: AnyElysia = app()): Promise<SetUp> {
  const pack = await makePack(api);
  const path = dependenciesPath(pack);

  return { web: webOf(api), path, removal: `${path}/${playerCore}`, visibility: visibilityPath(pack) };
}

describe('homebrew dependency routes', () => {
  test('the owner adds and removes an official pack, and the lists follow', async () => {
    const { web, path, removal } = await setUp();
    const before = await web.json('GET', path);
    expect(DependenciesBody.parse(before.body).candidates.map(({ title }) => title)).toStrictEqual(['Player Core']);

    const added = await web.json('POST', path, { body: coreDependency });
    expect(added.status).toBe(200);
    const afterAdd = DependenciesBody.parse(added.body);
    expect(afterAdd.dependencies).toStrictEqual([{ title: 'Player Core', official: true }]);
    expect(afterAdd.candidates).toStrictEqual([]);

    const removed = await web.json('DELETE', removal);
    expect(removed.status).toBe(200);
    expect(DependenciesBody.parse(removed.body).dependencies).toStrictEqual([]);
  });

  test('a pack extending itself is 409', async () => {
    const api = app();
    const pack = await makePack(api);
    const response = await webOf(api).json('POST', dependenciesPath(pack), { body: { dependsOn: pack.id } });

    expect(response.status).toBe(409);
    expect(ProblemBody.parse(response.body).message).toStrictEqual({ key: 'homebrew.pack.dependsOnItself' });
  });

  test('removing a dependency that entries use is 409, naming them', async () => {
    const usage = new InMemoryDependencyUsageDirectory();
    const api = app(new InMemoryPackEnablementDirectory(), usage);
    const pack = await makePack(api);
    const web = webOf(api);
    await web.status('POST', dependenciesPath(pack), { body: coreDependency });
    usage.use(ContentPackId.parse(pack.id), playerCore, 'Whirling Strike');

    const response = await web.json('DELETE', `${dependenciesPath(pack)}/${playerCore}`);

    expect(response.status).toBe(409);
    expect(ProblemBody.parse(response.body).message).toStrictEqual({
      key: 'homebrew.pack.dependencyInUse',
      params: { entries: 'Whirling Strike' },
    });
  });

  describe('someone who can read the pack but does not own it', () => {
    test('reads the list', async () => {
      const { web, path, visibility } = await setUp();
      await web.status('PATCH', visibility, { body: shareWithAll });

      expect(await web.status('GET', path, { as: ezren })).toBe(200);
    });

    test.each([
      ['POST', '', coreDependency],
      ['DELETE', `/${playerCore}`, undefined],
    ])('is 403 on %s dependencies%s', async (method, suffix, body) => {
      const { web, path, visibility } = await setUp();
      await web.status('PATCH', visibility, { body: shareWithAll });

      expect(await web.status(method, path + suffix, { as: ezren, body })).toBe(403);
    });
  });

  test.each([
    ['GET', '', undefined],
    ['POST', '', coreDependency],
    ['DELETE', `/${playerCore}`, undefined],
  ])('a pack the actor cannot read is 404 on %s dependencies%s', async (method, suffix, body) => {
    const { web, path } = await setUp();

    expect(await web.status(method, path + suffix, { as: ezren, body })).toBe(404);
  });

  test('depending on another user’s private pack is 404', async () => {
    const api = app();
    const { web, path } = await setUp(api);
    const draft = CreateHomebrewPackBody.parse({ title: 'Ezren spells', slug: 'ezren-spells' });
    const theirs = await makePack(api, ezren, draft);

    expect(await web.status('POST', path, { body: { dependsOn: theirs.id } })).toBe(404);
  });

  test('a body without a pack is 422', async () => {
    const { web, path } = await setUp();

    expect(await web.status('POST', path, { body: {} })).toBe(422);
  });
});
