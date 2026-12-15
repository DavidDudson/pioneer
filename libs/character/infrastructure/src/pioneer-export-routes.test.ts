import { describe, expect, test } from 'bun:test';

import {
  CharacterService,
  InMemoryCharacterRepository,
  InMemoryEmbeddedHomebrew,
  PioneerFileService,
} from '@pioneer/character/application';
import { CharacterName } from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { PioneerCharacterFile, PioneerFileJson, readPioneerCharacter } from '@pioneer/interop/pioneer';
import type { ContentSource } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { characterRoutes } from './character-routes';
import { pioneerFileRoutes } from './pioneer-file-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
const clock = fixedClock('2026-10-07T10:00:00Z');
const kyra = CharacterName.parse('Kyra');

const IssueMessage = z.object({ key: z.string(), params: z.unknown() });
const Issue = z.object({ path: z.array(z.string()), message: IssueMessage });
const ProblemBody = z.object({ issues: z.array(Issue) });

/** One pack loaded; `player-core` has the human ancestry Kyra is. */
function contentOf(pack: string): ContentSource {
  return fixedContent(new ContentPackBuilder().withId(pack).withAncestry('human').build());
}

/** Amiri's Kyra, and a client of the character and Pioneer file routes over the repository, with `pack` loaded. */
interface SetUp {
  readonly web: RouteClient;
  readonly kyra: Character;
  readonly path: string;
}

async function setUp(pack = 'player-core'): Promise<SetUp> {
  const repository = new InMemoryCharacterRepository();
  const auth = new FakeAuthenticator();
  const characters = new CharacterService(repository, contentOf('player-core'), clock);
  const created = await characters.create(amiri, { name: kyra, ancestry: humanAncestryId });

  const files = new PioneerFileService({
    repository,
    content: contentOf(pack),
    clock,
    homebrew: new InMemoryEmbeddedHomebrew(),
  });

  const api = new Elysia()
    .use(problemHandler)
    .use(characterRoutes(characters, auth))
    .use(pioneerFileRoutes(files, auth));

  return { web: routeClient(api), kyra: created, path: `/characters/${created.id}/export` };
}

describe('GET /characters/:id/export', () => {
  test('gives the owner a file that passes the schema and reads back as the same inputs', async () => {
    const { web, kyra: saved, path } = await setUp();
    const { id, ownerId, document } = saved;
    const response = await web.json('GET', path, { as: amiri });
    expect(response.status).toBe(200);
    const sent = PioneerFileJson.parse(response.body);
    const file = PioneerCharacterFile.parse(sent);
    expect(file.character).not.toHaveProperty('id');
    expect(file.character).not.toHaveProperty('ownerId');
    expect(readPioneerCharacter(sent, { id, ownerId })).toStrictEqual({ ok: true, character: document });
  });

  test.each([
    ["another user's character, the same as a missing one", ezren, 404],
    ['no signed-in user', undefined, 401],
  ])('is refused for %s', async (_who, as, status) => {
    const { web, path } = await setUp();

    expect(await web.status('GET', path, { as })).toBe(status);
  });

  test('is a 422 naming how many things no pack has, not a file that loses them', async () => {
    const { web, path } = await setUp('empty');
    const response = await web.json('GET', path, { as: amiri });
    expect(response.status).toBe(422);

    expect(ProblemBody.parse(response.body).issues).toStrictEqual([
      { path: ['content'], message: { key: 'character.validation.exportUnnamedContent', params: { count: 1 } } },
    ]);
  });
});
