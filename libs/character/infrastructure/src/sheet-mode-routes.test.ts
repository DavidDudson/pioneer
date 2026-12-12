import { describe, expect, test } from 'bun:test';

import {
  CharacterService,
  InMemoryCharacterRepository,
  InMemorySheetModeRepository,
  SheetModeService,
} from '@pioneer/character/application';
import { CharacterName, SheetMode } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { sheetModeRoutes } from './sheet-mode-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

/** The routes over a character Amiri owns. */
interface SetUp {
  /** The sheet-mode routes alone. */
  readonly web: RouteClient;
  /** Kyra's sheet-mode path. */
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-12T10:00:00Z');
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const repository = new InMemoryCharacterRepository();

  const kyra = await new CharacterService(repository, content, clock).create(amiri, {
    name: CharacterName.parse('Kyra'),
    ancestry: humanAncestryId,
  });

  const service = new SheetModeService(repository, new InMemorySheetModeRepository(), clock);
  const api = new Elysia().use(problemHandler).use(sheetModeRoutes(service, new FakeAuthenticator()));

  return { web: routeClient(api), path: `/characters/${kyra.id}/sheet-mode` };
}

/** A request to the routes: the method, who sends it (nobody when absent) and its body. */
interface Ask {
  readonly method: string;
  readonly as?: UserId;
  readonly body?: unknown;
}

const REFUSED: ReadonlyArray<[string, Ask, number]> = [
  ['signed out', { method: 'GET' }, 401],
  ["someone else's character, read", { method: 'GET', as: ezren }, 404],
  ["someone else's character, set", { method: 'PATCH', as: ezren, body: { mode: SheetMode.Plan } }, 404],
];

describe('sheet mode routes', () => {
  test('nothing remembered, then the tab switched to', async () => {
    const { web, path } = await setUp();
    const before = await web.json('GET', path, { as: amiri });
    expect(before.body).toStrictEqual({});

    const set = await web.json('PATCH', path, { as: amiri, body: { mode: SheetMode.Encounter } });
    expect(set).toStrictEqual({ status: 200, body: { mode: SheetMode.Encounter } });

    const after = await web.json('GET', path, { as: amiri });
    expect(after.body).toStrictEqual({ mode: SheetMode.Encounter });
  });

  test('an unknown tab is refused', async () => {
    const { web, path } = await setUp();

    expect(await web.status('PATCH', path, { as: amiri, body: { mode: 'combat' } })).toBe(422);
  });

  test.each(REFUSED)('%s is a %i', async (_who, { method, as, body }, status) => {
    const { web, path } = await setUp();

    expect(await web.status(method, path, { as, body })).toBe(status);
  });
});
