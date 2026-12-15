import { describe, expect, test } from 'bun:test';

import { CharacterService, InMemoryCharacterRepository } from '@pioneer/character/application';
import { CORE_RULE_LIMITS } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { characterRoutes } from './character-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

const CreatedBody = z.object({ id: z.string() });

/** Ezren's character, with the rule-limits path over it. */
interface SetUp {
  readonly web: RouteClient;
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const service = new CharacterService(new InMemoryCharacterRepository(), content, fixedClock('2026-10-17T10:00:00Z'));
  const routes = characterRoutes(service, new FakeAuthenticator());
  const web = routeClient(new Elysia().use(problemHandler).use(routes));

  const created = await web.json('POST', '/characters', {
    as: ezren,
    body: { name: 'Seelah', ancestry: humanAncestryId },
  });

  return { web, path: `/characters/${CreatedBody.parse(created.body).id}/rule-limits` };
}

describe('character rule-limit routes', () => {
  test('the owner reads the core rules’ limits', async () => {
    const { web, path } = await setUp();

    expect(await web.json('GET', path, { as: ezren })).toStrictEqual({ status: 200, body: CORE_RULE_LIMITS });
  });

  test('another user gets a 404', async () => {
    const { web, path } = await setUp();

    expect(await web.status('GET', path, { as: amiri })).toBe(404);
  });
});
