import { describe, expect, test } from 'bun:test';

import {
  CharacterPackService,
  CharacterService,
  InMemoryAttachedCampaignPacks,
  InMemoryCharacterPackCatalog,
  InMemoryCharacterPackRepository,
  InMemoryCharacterRepository,
} from '@pioneer/character/application';
import type { KnownPack } from '@pioneer/character/application';
import { AttachedCampaignName, CharacterName, PackPublisher, PackTitle } from '@pioneer/character/domain';
import type { CharacterId } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { ContentPackId } from '@pioneer/rules/sdk';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { characterPackRoutes } from './character-pack-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

const core = ContentPackId.parse(newId());
const spells = ContentPackId.parse(newId());
const feats = ContentPackId.parse(newId());
const foreign = ContentPackId.parse(newId());

function known(id: ContentPackId, title: string): KnownPack {
  return { id, title: PackTitle.parse(title), publisher: PackPublisher.parse('Paizo') };
}

/** The routes over a character Amiri owns. */
interface SetUp {
  readonly web: RouteClient;
  readonly campaigns: InMemoryAttachedCampaignPacks;
  /** Kyra's packs path. */
  readonly path: string;
  readonly characterId: CharacterId;
}

async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-14T10:00:00Z');
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const repository = new InMemoryCharacterRepository();

  const kyra = await new CharacterService(repository, content, clock).create(amiri, {
    name: CharacterName.parse('Kyra'),
    ancestry: humanAncestryId,
  });

  const catalog = new InMemoryCharacterPackCatalog()
    .pack({ ...known(core, 'Player Core'), official: true })
    .pack({ ...known(spells, 'Spells'), readers: [amiri] })
    .pack({ ...known(feats, 'Feats'), readers: [amiri] })
    .pack({ ...known(foreign, 'Foreign'), readers: [ezren] })
    .extend(feats, spells);

  const campaigns = new InMemoryAttachedCampaignPacks();

  const service = new CharacterPackService(
    { characters: repository, packs: new InMemoryCharacterPackRepository(), catalog, campaigns },
    clock,
  );

  const api = new Elysia().use(problemHandler).use(characterPackRoutes(service, new FakeAuthenticator()));

  return { web: routeClient(api), campaigns, path: `/characters/${kyra.id}/packs`, characterId: kyra.id };
}

/** Sent as Amiri, who owns Kyra. */
const AS_AMIRI = { as: amiri };

interface PackJson {
  readonly packId: string;
  readonly title: string;
  readonly removable: boolean;
  readonly requiredBy: ReadonlyArray<string>;
}

interface PacksJson {
  readonly decidedBy: string;
  readonly campaign?: string;
  readonly manageable: boolean;
  readonly enabled: ReadonlyArray<PackJson>;
  readonly candidates: ReadonlyArray<PackJson>;
}

interface ProblemJson {
  readonly message: { readonly key: string };
}

async function json<TBody>(response: Response): Promise<TBody> {
  // SAFETY: Response.json() is typed any; the caller names the body type its route returns.
  return (await response.json()) as TBody;
}

describe('character pack routes', () => {
  test('the owner enables a pack with the packs it extends, then disables them', async () => {
    const { web, path } = await setUp();
    const enabled = await web.send('POST', path, { ...AS_AMIRI, body: { packId: feats } });
    expect(enabled.status).toBe(200);
    const packs = await json<PacksJson>(enabled);
    expect(packs.decidedBy).toBe('character');
    expect(packs.manageable).toBe(true);
    expect(packs.enabled.map((pack) => [pack.title, pack.removable])).toStrictEqual([
      ['Player Core', false],
      ['Feats', true],
      ['Spells', false],
    ]);

    await web.send('DELETE', `${path}/${feats}`, AS_AMIRI);
    const disabled = await web.send('DELETE', `${path}/${spells}`, AS_AMIRI);
    const remaining = await json<PacksJson>(disabled);
    expect(remaining.enabled.map((pack) => pack.title)).toStrictEqual(['Player Core']);
  });

  test.each([
    ['a pack another enabled pack extends', spells, 'character.packs.requiredByRefusal'],
    ['an official pack, which is always on', core, 'character.packs.alwaysOnRefusal'],
  ])('disabling %s is a 409 naming why', async (_name, packId, key) => {
    const { web, path } = await setUp();
    await web.send('POST', path, { ...AS_AMIRI, body: { packId: feats } });
    const response = await web.send('DELETE', `${path}/${packId}`, AS_AMIRI);
    expect(response.status).toBe(409);
    const problem = await json<ProblemJson>(response);
    expect(problem.message.key).toBe(key);
  });

  test('a pack the owner may not read is a 404', async () => {
    const { web, path } = await setUp();

    expect(await web.status('POST', path, { ...AS_AMIRI, body: { packId: foreign } })).toBe(404);
  });

  test('attaching to a campaign switches the effective set, and refuses changes', async () => {
    const { web, campaigns, path, characterId } = await setUp();
    await web.send('POST', path, { ...AS_AMIRI, body: { packId: spells } });
    campaigns.attach(characterId, {
      name: AttachedCampaignName.parse('Abomination Vaults'),
      packs: [foreign],
      variants: [],
    });

    const read = await json<PacksJson>(await web.send('GET', path, AS_AMIRI));
    expect(read.decidedBy).toBe('campaign');
    expect(read.campaign).toBe('Abomination Vaults');
    expect(read.manageable).toBe(false);
    expect(read.enabled.map((pack) => pack.title)).toStrictEqual(['Player Core', 'Foreign']);

    const refused = await web.send('POST', path, { ...AS_AMIRI, body: { packId: feats } });
    expect(refused.status).toBe(409);
    const problem = await json<ProblemJson>(refused);
    expect(problem.message.key).toBe('character.packs.campaignDecides');

    campaigns.detach(characterId);
    const back = await json<PacksJson>(await web.send('GET', path, AS_AMIRI));
    expect(back.decidedBy).toBe('character');
    expect(back.enabled.map((pack) => pack.title)).toStrictEqual(['Player Core', 'Spells']);
  });

  test.each([
    ["another user's character", { as: ezren }, 404],
    ['no user', {}, 401],
  ])('%s is a %d', async (_name, init, status) => {
    const { web, path } = await setUp();

    expect(await web.status('GET', path, init)).toBe(status);
  });
});
