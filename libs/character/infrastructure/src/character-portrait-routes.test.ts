import { describe, expect, test } from 'bun:test';

import {
  CharacterPortraitService,
  CharacterService,
  InMemoryCharacterPortraitRepository,
  InMemoryCharacterRepository,
} from '@pioneer/character/application';
import { CharacterName } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { actingAs, FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { characterPortraitRoutes } from './character-portrait-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

/** What an edit's answer says about the portrait: the character's version and its stamp, absent for none. */
const Answer = z.object({ character: z.object({ version: z.number(), portrait: z.number().optional() }) });

const NUL = String.fromCodePoint(0);

/** A WebP file's opening twelve bytes (`RIFF`, a size, `WEBP`) then `tail` more bytes, as base64. */
function webp(tail: number): string {
  return btoa(`RIFF${NUL.repeat(4)}WEBP${'x'.repeat(tail)}`);
}

/** A response body as base64. */
async function base64Of(response: Response): Promise<string> {
  const bytes = new Uint8Array(await response.arrayBuffer());

  return btoa(String.fromCodePoint(...bytes));
}

interface SetUp {
  readonly version: number;
  readonly web: RouteClient;
  readonly api: Pick<Elysia, 'handle'>;
  readonly path: string;
}

/** The routes over Kyra, whom Amiri owns, with no portrait yet. */
async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-12T10:00:00Z');
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const repository = new InMemoryCharacterRepository();

  const kyra = await new CharacterService(repository, content, clock).create(amiri, {
    name: CharacterName.parse('Kyra'),
    ancestry: humanAncestryId,
  });

  const characters = new CharacterService(repository, content, clock);

  const service = new CharacterPortraitService({
    characters: repository,
    portraits: new InMemoryCharacterPortraitRepository(),
    edits: characters,
    clock,
  });

  const routes = characterPortraitRoutes(service, characters, new FakeAuthenticator());
  const api = new Elysia().use(problemHandler).use(routes);

  return { version: kyra.version, web: routeClient(api), api, path: `/characters/${kyra.id}/portrait` };
}

describe('character portrait routes', () => {
  test('the images are stored and marked on the character, then read back as WebP at each size', async () => {
    const { web, path, version } = await setUp();
    const full = webp(40);
    const thumb = webp(8);

    const set = await web.json('PUT', path, { as: amiri, body: { expectedVersion: version, full, thumb } });
    const answer = Answer.parse(set.body);
    expect([set.status, answer.character.version, answer.character.portrait === undefined]).toStrictEqual([
      200,
      version + 1,
      false,
    ]);

    const readFull = await web.send('GET', `${path}/full`, { as: amiri });
    expect(readFull.headers.get('content-type')).toBe('image/webp');
    expect(await base64Of(readFull)).toBe(full);
    expect(await base64Of(await web.send('GET', `${path}/thumb`, { as: amiri }))).toBe(thumb);
  });

  test('a browser holding the current image is told it has not changed', async () => {
    const { web, api, path, version } = await setUp();
    await web.json('PUT', path, { as: amiri, body: { expectedVersion: version, full: webp(4), thumb: webp(4) } });
    const first = await web.send('GET', `${path}/thumb`, { as: amiri });
    const etag = first.headers.get('etag') ?? '';

    const again = await api.handle(
      new Request(`http://localhost${path}/thumb`, { headers: { ...actingAs(amiri), 'if-none-match': etag } }),
    );

    expect([etag === '', again.status]).toStrictEqual([false, 304]);
    expect(first.headers.get('cache-control')).toBe('private, max-age=31536000, immutable');
  });

  test('removing the portrait clears the mark and leaves nothing to read', async () => {
    const { web, path, version } = await setUp();
    await web.json('PUT', path, { as: amiri, body: { expectedVersion: version, full: webp(4), thumb: webp(4) } });
    const removed = await web.json('DELETE', `${path}?expectedVersion=${version + 1}`, { as: amiri });
    const answer = Answer.parse(removed.body);
    expect([removed.status, answer.character.version, answer.character.portrait]).toStrictEqual([
      200,
      version + 2,
      undefined,
    ]);

    expect(await web.status('GET', `${path}/full`, { as: amiri })).toBe(404);
  });

  test('a stale version is a conflict and stores nothing the character shows', async () => {
    const { web, path, version } = await setUp();
    const images = { full: webp(4), thumb: webp(4) };

    expect(await web.status('PUT', path, { as: amiri, body: { expectedVersion: version + 5, ...images } })).toBe(409);
    expect(await web.status('GET', `${path}/full`, { as: amiri })).toBe(404);
  });

  test.each([
    ['not WebP', { full: btoa('PNG....'), thumb: webp(4) }],
    ['a full image over the cap', { full: webp(70_000), thumb: webp(4) }],
    ['a thumbnail over the cap', { full: webp(4), thumb: webp(9000) }],
  ])('%s is refused', async (_what, images) => {
    const { web, path, version } = await setUp();

    expect(await web.status('PUT', path, { as: amiri, body: { expectedVersion: version, ...images } })).toBe(422);
  });

  test('signed out, nothing is read', async () => {
    const { web, path } = await setUp();

    expect(await web.status('GET', `${path}/thumb`)).toBe(401);
  });

  test("another user's character has no portrait to read, set or remove", async () => {
    const { web, path, version } = await setUp();
    const images = { expectedVersion: version, full: webp(4), thumb: webp(4) };
    await web.json('PUT', path, { as: amiri, body: images });

    expect(await web.status('GET', `${path}/thumb`, { as: ezren })).toBe(404);
    expect(await web.status('PUT', path, { as: ezren, body: images })).toBe(404);
    expect(await web.status('DELETE', `${path}?expectedVersion=${version + 1}`, { as: ezren })).toBe(404);
  });

  test('a character with no portrait has nothing to read', async () => {
    const { web, path } = await setUp();

    expect(await web.status('GET', `${path}/full`, { as: amiri })).toBe(404);
  });
});
