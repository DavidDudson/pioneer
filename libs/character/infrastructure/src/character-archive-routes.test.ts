import { describe, expect, test } from 'bun:test';

import { CharacterService, InMemoryCharacterRepository } from '@pioneer/character/application';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteRequestInit } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { characterRoutes } from './character-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

const AS_AMIRI: RouteRequestInit = { as: amiri };
const CreatedBody = z.object({ id: z.string() });

/** Amiri's character Ezren, and a client over the character routes. */
interface SetUp {
  readonly web: RouteClient;
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const repository = new InMemoryCharacterRepository();
  const service = new CharacterService(repository, content, fixedClock('2026-10-15T08:00:00Z'));
  const routes = characterRoutes(service, new FakeAuthenticator());
  const web = routeClient(new Elysia().use(problemHandler).use(routes));
  const body = { name: 'Ezren', ancestry: humanAncestryId };
  const created = await web.json('POST', '/characters', { ...AS_AMIRI, body });

  return { web, path: `/characters/${CreatedBody.parse(created.body).id}` };
}

describe('archived character routes (ADR-0062)', () => {
  test('archive hides the character, restore brings it back', async () => {
    const { web, path } = await setUp();
    expect(await web.status('POST', `${path}/archive`, AS_AMIRI)).toBe(200);
    expect(await web.status('GET', path, AS_AMIRI)).toBe(404);

    const live = await web.json('GET', '/characters', AS_AMIRI);
    expect(live.body).toMatchObject({ items: [], total: 0 });

    const archived = await web.json('GET', '/characters/archived', AS_AMIRI);
    expect(archived.body).toHaveLength(1);

    expect(await web.status('POST', `${path}/restore`, AS_AMIRI)).toBe(200);
    expect(await web.status('GET', path, AS_AMIRI)).toBe(200);
  });

  test('an edit to an archived character is a 404', async () => {
    const { web, path } = await setUp();
    await web.status('POST', `${path}/archive`, AS_AMIRI);
    const body = { expectedVersion: 1, patch: { field: 'level', value: 2 } };

    expect(await web.status('PATCH', path, { ...AS_AMIRI, body })).toBe(404);
  });

  test("someone else's character is a 404", async () => {
    const { web, path } = await setUp();

    expect(await web.status('POST', `${path}/archive`, { as: ezren })).toBe(404);
  });

  test('signed out is a 401', async () => {
    const { web, path } = await setUp();

    expect(await web.status('POST', `${path}/archive`)).toBe(401);
    expect(await web.status('GET', '/characters/archived')).toBe(401);
  });
});
