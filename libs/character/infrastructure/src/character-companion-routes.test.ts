import { describe, expect, test } from 'bun:test';

import {
  CharacterCompanionService,
  CharacterService,
  InMemoryCharacterCompanionRepository,
  InMemoryCharacterRepository,
} from '@pioneer/character/application';
import type { CharacterId } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { characterCompanionRoutes } from './character-companion-routes';
import { characterRoutes } from './character-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
const NOW = '2026-11-15T10:00:00Z';

function api(): RouteClient {
  const clock = fixedClock(NOW);
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const repository = new InMemoryCharacterRepository();

  const companions = new CharacterCompanionService(
    { characters: repository, companions: new InMemoryCharacterCompanionRepository() },
    clock,
  );

  const auth = new FakeAuthenticator();

  const server = new Elysia()
    .use(problemHandler)
    .use(characterRoutes(new CharacterService(repository, content, clock), auth))
    .use(characterCompanionRoutes(companions, auth));

  return routeClient(server);
}

interface Created {
  readonly id: CharacterId;
  readonly version: number;
}

async function createdBy(web: RouteClient, owner: UserId): Promise<Created> {
  const body = { name: 'Seelah', ancestry: humanAncestryId };
  const response = await web.send('POST', '/characters', { as: owner, body });

  // SAFETY: the create endpoint answers with the character it made, whose id and version `Created` names.
  return (await response.json()) as Created;
}

/** The body that adds a familiar. */
interface PipBody {
  readonly kind: 'familiar';
  readonly name: 'Pip';
  readonly form: Record<string, never>;
  readonly grantedBy: 'witch-lesson:0';
  readonly expectedVersion: number;
}

/** A familiar called Pip, granted by the witch's lesson slot. */
function pip(version: number): PipBody {
  return { kind: 'familiar', name: 'Pip', form: {}, grantedBy: 'witch-lesson:0', expectedVersion: version };
}

describe('character companion routes', () => {
  test('a character without a familiar lists none', async () => {
    const web = api();
    const { id } = await createdBy(web, amiri);

    const response = await web.json('GET', `/characters/${id}/companions`, { as: amiri });

    expect(response).toStrictEqual({ status: 200, body: { companions: [] } });
  });

  test('the owner adds a familiar and reads it back', async () => {
    const web = api();
    const { id, version } = await createdBy(web, amiri);
    const path = `/characters/${id}/companions`;

    const added = await web.status('POST', path, { as: amiri, body: pip(version) });
    const listed = await web.send('GET', path, { as: amiri });

    expect(added).toBe(200);
    // SAFETY: the list endpoint answers with the companions, of which the test reads the name and kind.
    const { companions } = (await listed.json()) as { companions: Array<{ name: string; kind: string }> };
    expect(companions.map((each) => [each.name, each.kind])).toStrictEqual([['Pip', 'familiar']]);
  });

  test('a second live familiar is a 409', async () => {
    const web = api();
    const { id, version } = await createdBy(web, amiri);
    const path = `/characters/${id}/companions`;

    const first = await web.status('POST', path, { as: amiri, body: pip(version) });
    const second = await web.status('POST', path, { as: amiri, body: pip(version) });

    expect([first, second]).toStrictEqual([200, 409]);
  });

  test('another user reads and writes as if the character were missing', async () => {
    const web = api();
    const { id, version } = await createdBy(web, amiri);
    const path = `/characters/${id}/companions`;

    const read = await web.status('GET', path, { as: ezren });
    const write = await web.status('POST', path, { as: ezren, body: pip(version) });

    expect([read, write]).toStrictEqual([404, 404]);
  });

  test('a familiar with no name is a 422', async () => {
    const web = api();
    const { id, version } = await createdBy(web, amiri);

    const status = await web.status('POST', `/characters/${id}/companions`, {
      as: amiri,
      body: { ...pip(version), name: ' ' },
    });

    expect(status).toBe(422);
  });
});
