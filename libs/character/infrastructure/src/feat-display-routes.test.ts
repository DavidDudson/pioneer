import { describe, expect, test } from 'bun:test';

import {
  CharacterService,
  FeatDisplayService,
  InMemoryCharacterRepository,
  InMemoryFeatDisplayRepository,
} from '@pioneer/character/application';
import { CharacterName, FeatDisplaySection } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { featDisplayRoutes } from './feat-display-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

/** The routes over a character Amiri owns. */
interface SetUp {
  /** The feat-display routes alone. */
  readonly web: RouteClient;
  /** Kyra's feat-display path. */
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

  const service = new FeatDisplayService(repository, new InMemoryFeatDisplayRepository(), clock);
  const api = new Elysia().use(problemHandler).use(featDisplayRoutes(service, new FakeAuthenticator()));

  return { web: routeClient(api), path: `/characters/${kyra.id}/feat-display` };
}

/** A request to the routes: the method, who sends it (nobody when absent) and its body. */
interface Ask {
  readonly method: string;
  readonly as?: UserId;
  readonly body?: unknown;
}

const SHOW = { section: FeatDisplaySection.Feats, showGrantOnly: true };
const SHOWN = { showGrantOnly: [FeatDisplaySection.Feats] };

const REFUSED: ReadonlyArray<[string, Ask, number]> = [
  ['signed out', { method: 'GET' }, 401],
  ["someone else's character, read", { method: 'GET', as: ezren }, 404],
  ["someone else's character, set", { method: 'PATCH', as: ezren, body: SHOW }, 404],
];

describe('feat display routes', () => {
  test('nothing shown, then the section shown, then hidden again', async () => {
    const { web, path } = await setUp();
    const before = await web.json('GET', path, { as: amiri });
    expect(before.body).toStrictEqual({ showGrantOnly: [] });

    const set = await web.json('PATCH', path, { as: amiri, body: SHOW });
    expect(set).toStrictEqual({ status: 200, body: SHOWN });

    const after = await web.json('GET', path, { as: amiri });
    expect(after.body).toStrictEqual(SHOWN);

    const hidden = await web.json('PATCH', path, { as: amiri, body: { ...SHOW, showGrantOnly: false } });
    expect(hidden.body).toStrictEqual({ showGrantOnly: [] });
  });

  test('an unknown section is refused', async () => {
    const { web, path } = await setUp();

    expect(await web.status('PATCH', path, { as: amiri, body: { ...SHOW, section: 'combat' } })).toBe(422);
  });

  test.each(REFUSED)('%s is a %i', async (_who, { method, as, body }, status) => {
    const { web, path } = await setUp();

    expect(await web.status(method, path, { as, body })).toBe(status);
  });
});
