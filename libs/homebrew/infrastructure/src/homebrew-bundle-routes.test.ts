import { describe, expect, test } from 'bun:test';

import {
  HomebrewBundleService,
  InMemoryHomebrewPackRepository,
  InMemoryPackBundleSource,
  InMemoryPackDirectory,
  InMemoryPackEnablementDirectory,
  PackAccessPolicy,
} from '@pioneer/homebrew/application';
import type { HomebrewPack } from '@pioneer/homebrew/domain';
import { HomebrewPackBuilder } from '@pioneer/homebrew/domain/testing';
import { ContentManifest, PackVisibility } from '@pioneer/rules/rule-elements';
import { newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import {
  HOMEBREW_BUNDLE_CACHE_CONTROL,
  HOMEBREW_MANIFEST_CACHE_CONTROL,
  homebrewBundleRoutes,
} from './homebrew-bundle-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
const stranger = UserId.parse(newId());

interface Fixture {
  readonly web: RouteClient;
  readonly pack: HomebrewPack;
}

async function appWith(): Promise<Fixture> {
  const pack = new HomebrewPackBuilder().slug('table-rules').ownedBy(amiri).visibleTo(PackVisibility.Campaign).build();
  const packs = new InMemoryHomebrewPackRepository();
  await packs.insert(pack);

  const service = new HomebrewBundleService({
    directory: new InMemoryPackDirectory(packs),
    access: new PackAccessPolicy(new InMemoryPackEnablementDirectory().enable(pack.id, 'The Table', [ezren])),
    bundles: new InMemoryPackBundleSource([pack]),
  });

  const api = new Elysia().use(problemHandler).use(homebrewBundleRoutes(service, new FakeAuthenticator()));

  return { web: routeClient(api), pack };
}

const MANIFEST = '/content/homebrew/manifest';
const BUNDLES = '/content/homebrew/bundles/table-rules';

describe('homebrew bundle routes', () => {
  test.each([
    ['POST', MANIFEST],
    ['GET', `${BUNDLES}/pack.0000000000000000.json`],
  ])('%s %s needs a signed-in user', async (method, path) => {
    const { web, pack } = await appWith();

    expect(await web.status(method, path, { body: method === 'POST' ? { packs: [pack.id] } : undefined })).toBe(401);
  });

  test('a member reads the manifest and the bundle it names, both private to their browser', async () => {
    const { web, pack } = await appWith();

    const manifestResponse = await web.send('POST', MANIFEST, { as: ezren, body: { packs: [pack.id] } });
    const manifest = ContentManifest.parse(await manifestResponse.json());
    const [listed] = manifest.packs;
    const bundleResponse = await web.send('GET', `${BUNDLES}/${listed?.file}`, { as: ezren });

    expect(manifestResponse.status).toBe(200);
    expect(manifestResponse.headers.get('cache-control')).toBe(HOMEBREW_MANIFEST_CACHE_CONTROL);
    expect(String(listed?.id)).toBe('table-rules');
    expect(bundleResponse.status).toBe(200);
    expect(bundleResponse.headers.get('cache-control')).toBe(HOMEBREW_BUNDLE_CACHE_CONTROL);
  });

  test('a stranger gets an empty manifest, and a 404 for the bundle', async () => {
    const { web, pack } = await appWith();
    const body = { packs: [pack.id] };
    const owners = await web.json('POST', MANIFEST, { as: amiri, body });
    const [listed] = ContentManifest.parse(owners.body).packs;

    const manifestResponse = await web.json('POST', MANIFEST, { as: stranger, body });

    expect(ContentManifest.parse(manifestResponse.body).packs).toStrictEqual([]);
    expect(await web.status('GET', `${BUNDLES}/${listed?.file}`, { as: stranger })).toBe(404);
  });
});
