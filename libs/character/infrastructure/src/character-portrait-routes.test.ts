import { describe, expect, test } from 'bun:test';

import {
  CharacterPortraitService,
  CharacterService,
  InMemoryCharacterPortraitRepository,
  InMemoryCharacterRepository,
} from '@pioneer/character/application';
import { CharacterName } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/sdk/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { actingAs, FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { characterPortraitRoutes } from './character-portrait-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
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

  const service = new CharacterPortraitService(repository, new InMemoryCharacterPortraitRepository(), clock);
  const api = new Elysia().use(problemHandler).use(characterPortraitRoutes(service, new FakeAuthenticator()));

  return { web: routeClient(api), api, path: `/characters/${kyra.id}/portrait` };
}

describe('character portrait routes', () => {
  test('the images are stored, then read back as WebP at each size', async () => {
    const { web, path } = await setUp();
    const full = webp(40);
    const thumb = webp(8);

    const set = await web.json('PUT', path, { as: amiri, body: { full, thumb } });
    expect(set).toStrictEqual({ status: 200, body: { hasPortrait: true } });

    const readFull = await web.send('GET', `${path}/full`, { as: amiri });
    expect(readFull.headers.get('content-type')).toBe('image/webp');
    expect(await base64Of(readFull)).toBe(full);
    expect(await base64Of(await web.send('GET', `${path}/thumb`, { as: amiri }))).toBe(thumb);
  });

  test('a browser holding the current image is told it has not changed', async () => {
    const { web, api, path } = await setUp();
    await web.json('PUT', path, { as: amiri, body: { full: webp(4), thumb: webp(4) } });
    const first = await web.send('GET', `${path}/thumb`, { as: amiri });
    const etag = first.headers.get('etag') ?? '';

    const again = await api.handle(
      new Request(`http://localhost${path}/thumb`, { headers: { ...actingAs(amiri), 'if-none-match': etag } }),
    );

    expect([etag === '', again.status]).toStrictEqual([false, 304]);
    expect(first.headers.get('cache-control')).toBe('private, max-age=31536000, immutable');
  });

  test('removing the portrait leaves nothing to read', async () => {
    const { web, path } = await setUp();
    await web.json('PUT', path, { as: amiri, body: { full: webp(4), thumb: webp(4) } });
    const removed = await web.json('DELETE', path, { as: amiri });
    expect(removed).toStrictEqual({ status: 200, body: { hasPortrait: false } });
    expect(await web.status('GET', `${path}/full`, { as: amiri })).toBe(404);
  });

  test.each([
    ['not WebP', { full: btoa('PNG....'), thumb: webp(4) }],
    ['a full image over the cap', { full: webp(70_000), thumb: webp(4) }],
    ['a thumbnail over the cap', { full: webp(4), thumb: webp(9000) }],
  ])('%s is refused', async (_what, body) => {
    const { web, path } = await setUp();

    expect(await web.status('PUT', path, { as: amiri, body })).toBe(422);
  });

  test('signed out, nothing is read', async () => {
    const { web, path } = await setUp();

    expect(await web.status('GET', `${path}/thumb`)).toBe(401);
  });

  test("another user's portrait is not found to read or to set", async () => {
    const { web, path } = await setUp();
    const images = { full: webp(4), thumb: webp(4) };
    await web.json('PUT', path, { as: amiri, body: images });

    expect(await web.status('GET', `${path}/thumb`, { as: ezren })).toBe(404);
    expect(await web.status('PUT', path, { as: ezren, body: images })).toBe(404);
    expect(await web.status('DELETE', path, { as: ezren })).toBe(404);
  });

  test('a character with no portrait has nothing to read', async () => {
    const { web, path } = await setUp();

    expect(await web.status('GET', `${path}/full`, { as: amiri })).toBe(404);
  });
});
