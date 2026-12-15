import { describe, expect, test } from 'bun:test';

import {
  CharacterService,
  InMemoryCharacterRepository,
  InMemoryEmbeddedHomebrew,
  PioneerFileService,
} from '@pioneer/character/application';
import { CharacterId, CharacterListQuery, CharacterName } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import type { PioneerCharacterFile } from '@pioneer/interop/pioneer';
import type { ContentSource } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteJson } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { characterRoutes } from './character-routes';
import { pioneerFileRoutes } from './pioneer-file-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
const clock = fixedClock('2026-10-07T10:00:00Z');
const kyra = CharacterName.parse('Kyra');
const NEWER_FORMAT = 99;
const everything = CharacterListQuery.parse({});

const IMPORT = '/characters/import/pioneer';

const IssueMessage = z.object({ key: z.string() });
const Issue = z.object({ message: IssueMessage });
const ProblemBody = z.object({ issues: z.array(Issue) });

/** One pack loaded; `player-core` has the human ancestry Kyra is. */
function contentOf(pack: string): ContentSource {
  return fixedContent(new ContentPackBuilder().withId(pack).withAncestry('human').build());
}

/** A server over a repository with `pack` loaded: a client of the character and Pioneer file routes, and both services. */
interface Server {
  readonly characters: CharacterService;
  readonly files: PioneerFileService;
  readonly web: RouteClient;
}

function serverOver(repository: InMemoryCharacterRepository, pack = 'player-core'): Server {
  const auth = new FakeAuthenticator();
  const characters = new CharacterService(repository, contentOf(pack), clock);

  const files = new PioneerFileService({
    repository,
    content: contentOf(pack),
    clock,
    homebrew: new InMemoryEmbeddedHomebrew(),
  });

  const app = new Elysia()
    .use(problemHandler)
    .use(characterRoutes(characters, auth))
    .use(pioneerFileRoutes(files, auth));

  return { characters, files, web: routeClient(app) };
}

/** Kyra exported by `amiri` from a server that has the `player-core` pack. */
async function exportedKyra(): Promise<PioneerCharacterFile> {
  const { characters, files } = serverOver(new InMemoryCharacterRepository());
  const { id } = await characters.create(amiri, { name: kyra, ancestry: humanAncestryId });

  return files.export(amiri, id);
}

/** Asserts a refusal with the first issue's message `key`. */
function expectRefusal(response: RouteJson, key: string): void {
  expect(response.status).toBe(422);
  expect(ProblemBody.parse(response.body).issues[0]?.message.key).toBe(key);
}

describe('POST /characters/import/pioneer', () => {
  test("makes a new character of the importer with the exported character's stored inputs", async () => {
    const file = await exportedKyra();
    const { web, files } = serverOver(new InMemoryCharacterRepository());

    const response = await web.json('POST', IMPORT, { as: ezren, body: file });
    expect(response.status).toBe(200);

    const saved = z.object({ id: CharacterId, ownerId: UserId }).parse(response.body);
    expect(saved.ownerId).toBe(ezren);
    const exportedAgain = await files.export(ezren, saved.id);
    expect(exportedAgain).toStrictEqual(file);
  });

  test('is a 401 with no signed-in user', async () => {
    const { web } = serverOver(new InMemoryCharacterRepository());

    expect(await web.status('POST', IMPORT, { body: await exportedKyra() })).toBe(401);
  });

  test('refuses a newer format version with its own problem, saving nothing', async () => {
    const { web, characters } = serverOver(new InMemoryCharacterRepository());
    const file = { ...(await exportedKyra()), formatVersion: NEWER_FORMAT };

    expectRefusal(
      await web.json('POST', IMPORT, { as: ezren, body: file }),
      'character.import.pioneer.problem.newerFormat',
    );
    expect(await characters.list(ezren, everything)).toStrictEqual([]);
  });

  test('refuses anything that is not a Pioneer file as malformed', async () => {
    const { web } = serverOver(new InMemoryCharacterRepository());

    expectRefusal(
      await web.json('POST', IMPORT, { as: ezren, body: { hello: 'world' } }),
      'character.import.pioneer.problem.malformed',
    );
  });
});

describe('POST /characters/import/pioneer/preview', () => {
  test('lists no unmatched content when every entry is loaded, and saves nothing', async () => {
    const { web, characters } = serverOver(new InMemoryCharacterRepository());

    const response = await web.json('POST', `${IMPORT}/preview`, { as: ezren, body: await exportedKyra() });

    expect(response).toStrictEqual({
      status: 200,
      body: { name: 'Kyra', level: 1, homebrew: [], unmatched: [] },
    });
    expect(await characters.list(ezren, everything)).toStrictEqual([]);
  });

  test('lists what no loaded pack has by kind', async () => {
    const { web } = serverOver(new InMemoryCharacterRepository(), 'other-pack');

    const response = await web.json('POST', `${IMPORT}/preview`, { as: ezren, body: await exportedKyra() });

    expect(response).toStrictEqual({
      status: 200,
      body: {
        name: 'Kyra',
        level: 1,
        homebrew: [],
        unmatched: [{ kind: 'ancestry', entries: [{ source: 'player-core', slug: 'ancestry:human' }] }],
      },
    });
  });
});

describe('a character imported with content no loaded pack has', () => {
  test('opens as a sheet and lists, keeping the content as ids', async () => {
    const file = await exportedKyra();
    const { web, characters } = serverOver(new InMemoryCharacterRepository(), 'other-pack');

    const created = await web.json('POST', IMPORT, { as: ezren, body: file });
    const { id } = z.object({ id: CharacterId }).parse(created.body);

    expect(await web.status('GET', `/characters/${id}`, { as: ezren })).toBe(200);
    expect(await characters.list(ezren, everything)).toHaveLength(1);
  });
});
