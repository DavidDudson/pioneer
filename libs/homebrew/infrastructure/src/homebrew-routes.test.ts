import { describe, expect, test } from 'bun:test';

import { InMemoryPackEnablementDirectory } from '@pioneer/homebrew/application';
import { ContentPackId } from '@pioneer/rules/sdk';
import { newId } from '@pioneer/shared/kernel';
import { routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteRequestInit } from '@pioneer/shared/server/testing';
import type { AnyElysia } from 'elysia';
import * as z from 'zod';

import {
  amiri,
  app,
  coreDependency,
  ezren,
  feats,
  makePack,
  playerCore,
  shareWithAll,
  visibilityPath,
} from './testing/homebrew-route-fixtures';

/** The fields of a response body the specs read. */
const IdBody = z.object({ id: z.string() });
const ProblemBody = z.object({ message: z.unknown() });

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

const unknownId = newId();

/** Amiri's pack with the routes over it, and the campaign directory to enable it in. */
interface PackOfAmiri {
  readonly web: RouteClient;
  readonly path: string;
  readonly enablement: InMemoryPackEnablementDirectory;
  readonly id: string;
}

async function packOfAmiri(): Promise<PackOfAmiri> {
  const enablement = new InMemoryPackEnablementDirectory();
  const api = app(enablement);
  const pack = await makePack(api);

  return { web: webOf(api), path: visibilityPath(pack), enablement, id: pack.id };
}

/** The ids a GET on `path` lists. */
async function idsFrom(web: RouteClient, path: string): Promise<ReadonlyArray<string>> {
  const { body } = await web.json('GET', path);

  return z
    .array(IdBody)
    .parse(body)
    .map(({ id }) => id);
}

describe('homebrew routes', () => {
  test('create, then get and list it', async () => {
    const web = webOf(app());
    const created = await web.json('POST', '/homebrew/packs', { body: feats });
    expect(created.status).toBe(200);
    expect(created.body).toMatchObject({ slug: 'amiri-feats', ownerId: amiri, visibility: 'private', entryCount: 0 });
    const { id } = IdBody.parse(created.body);

    const got = await web.json('GET', `/homebrew/packs/${id}`);
    expect(IdBody.parse(got.body).id).toBe(id);
    expect(await idsFrom(web, '/homebrew/packs')).toStrictEqual([id]);
  });

  test('a slug in use is 409', async () => {
    const web = webOf(app());
    await web.status('POST', '/homebrew/packs', { body: feats });
    const response = await web.json('POST', '/homebrew/packs', { as: ezren, body: feats });

    expect(response.status).toBe(409);
    expect(ProblemBody.parse(response.body).message).toStrictEqual({ key: 'homebrew.pack.slugTaken' });
  });

  test('another user’s pack is 404', async () => {
    const api = app();
    const pack = await makePack(api);

    expect(await webOf(api).status('GET', `/homebrew/packs/${pack.id}`, { as: ezren })).toBe(404);
  });

  test('a bad slug is 422', async () => {
    const body = { title: 'Amiri feats', slug: 'Not A Slug' };

    expect(await webOf(app()).status('POST', '/homebrew/packs', { body })).toBe(422);
  });

  test.each([
    ['GET', '/homebrew/packs', undefined],
    ['GET', `/homebrew/packs/${unknownId}`, undefined],
    ['POST', '/homebrew/packs', feats],
    ['PATCH', `/homebrew/packs/${unknownId}/visibility`, shareWithAll],
    ['GET', `/homebrew/packs/${unknownId}/dependencies`, undefined],
    ['POST', `/homebrew/packs/${unknownId}/dependencies`, coreDependency],
    ['DELETE', `/homebrew/packs/${unknownId}/dependencies/${playerCore}`, undefined],
  ])('%s %s needs a signed-in user: 401', async (method, path, body) => {
    expect(await webOf(app()).status(method, path, { as: undefined, body })).toBe(401);
  });

  describe('PATCH /homebrew/packs/:id/visibility', () => {
    test('the owner changes it, and a stranger then reads the pack', async () => {
      const { web, path, id } = await packOfAmiri();
      const changed = await web.json('PATCH', path, { body: shareWithAll });
      expect(changed.status).toBe(200);
      expect(changed.body).toMatchObject({ visibility: 'public' });

      expect(await web.status('GET', `/homebrew/packs/${id}`, { as: ezren })).toBe(200);
    });

    test('someone who can read the pack but does not own it is 403', async () => {
      const { web, path } = await packOfAmiri();
      await web.status('PATCH', path, { body: shareWithAll });

      expect(await web.status('PATCH', path, { as: ezren, body: { visibility: 'private' } })).toBe(403);
    });

    test('a member of a campaign that enables the pack can read it but not change it: 403', async () => {
      const { web, path, enablement, id } = await packOfAmiri();
      await web.status('PATCH', path, { body: { visibility: 'campaign' } });
      enablement.enable(ContentPackId.parse(id), 'Kingmaker', [ezren]);

      expect(await web.status('PATCH', path, { as: ezren, body: { visibility: 'public' } })).toBe(403);
    });

    test('someone who cannot read the pack is 404', async () => {
      const { web, path } = await packOfAmiri();

      expect(await web.status('PATCH', path, { as: ezren, body: shareWithAll })).toBe(404);
    });

    test('a missing pack is 404', async () => {
      const { web } = await packOfAmiri();

      expect(await web.status('PATCH', `/homebrew/packs/${unknownId}/visibility`, { body: shareWithAll })).toBe(404);
    });

    test('private while a campaign enables the pack is 409, naming the campaign', async () => {
      const { web, path, enablement, id } = await packOfAmiri();
      await web.status('PATCH', path, { body: { visibility: 'campaign' } });
      enablement.enable(ContentPackId.parse(id), 'Kingmaker', [ezren]);

      const response = await web.json('PATCH', path, { body: { visibility: 'private' } });

      expect(response.status).toBe(409);
      expect(ProblemBody.parse(response.body).message).toStrictEqual({
        key: 'homebrew.pack.campaignsEnableIt',
        params: { campaigns: 'Kingmaker' },
      });
    });

    test('an unknown visibility is 422', async () => {
      const { web, path } = await packOfAmiri();

      expect(await web.status('PATCH', path, { body: { visibility: 'everyone' } })).toBe(422);
    });
  });
});

describe('archived homebrew pack routes (ADR-0062)', () => {
  test('archive hides the pack, restore brings it back', async () => {
    const api = app();
    const web = webOf(api);
    const pack = await makePack(api);
    const path = `/homebrew/packs/${pack.id}`;
    expect(await web.status('POST', `${path}/archive`)).toBe(200);
    expect(await web.status('GET', path)).toBe(404);
    expect(await idsFrom(web, '/homebrew/packs')).toStrictEqual([]);
    expect(await idsFrom(web, '/homebrew/packs/archived')).toStrictEqual([pack.id]);
    expect(await web.status('PATCH', visibilityPath(pack), { body: shareWithAll })).toBe(404);

    expect(await web.status('POST', `${path}/restore`)).toBe(200);
    expect(await web.status('GET', path)).toBe(200);
    expect(await idsFrom(web, '/homebrew/packs/archived')).toStrictEqual([]);
  });

  test('another user’s pack is 404, one they may read is 403, and signed out is 401', async () => {
    const api = app();
    const web = webOf(api);
    const pack = await makePack(api);
    const archive = `/homebrew/packs/${pack.id}/archive`;
    expect(await web.status('POST', archive, { as: ezren })).toBe(404);
    await web.status('PATCH', visibilityPath(pack), { body: shareWithAll });
    expect(await web.status('POST', archive, { as: ezren })).toBe(403);
    expect(await web.status('POST', archive, { as: undefined })).toBe(401);
    expect(await web.status('GET', '/homebrew/packs/archived', { as: undefined })).toBe(401);
  });
});
