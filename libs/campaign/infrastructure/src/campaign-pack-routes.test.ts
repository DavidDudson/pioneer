import { describe, expect, test } from 'bun:test';

import {
  CampaignInviteService,
  CampaignPartyService,
  CampaignService,
  InMemoryCampaignInviteRepository,
  InMemoryCampaignPartyRepository,
  InMemoryCampaignRepository,
  InMemoryCharacterDirectory,
  InMemoryMemberDirectory,
  InMemoryPackCatalog,
} from '@pioneer/campaign/application';
import type { KnownPack } from '@pioneer/campaign/application';
import { EnabledPackId, PackPublisher, PackTitle } from '@pioneer/campaign/domain';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import type { Problem } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteJson, RouteRequestInit } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { campaignRoutes } from './campaign-routes';
import {
  itemApprovalService,
  itemTransferService,
  keyItemService,
  packService,
  partyStashService,
  ruleLimitService,
  variantService,
} from './testing/campaign-pack-fixtures';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
const stranger = UserId.parse(newId());

const core = EnabledPackId.parse(newId());
const spells = EnabledPackId.parse(newId());
const feats = EnabledPackId.parse(newId());
const secret = EnabledPackId.parse(newId());
const foreign = EnabledPackId.parse(newId());

function known(id: EnabledPackId, title: string): KnownPack {
  return { id, title: PackTitle.parse(title), publisher: PackPublisher.parse('Paizo') };
}

function app(): RouteClient {
  const clock = fixedClock('2026-10-10T10:00:00Z');
  const campaigns = new InMemoryCampaignRepository();
  const directory = new InMemoryMemberDirectory().name(amiri, 'Amiri').name(ezren, 'Ezren');
  const inviteRepository = new InMemoryCampaignInviteRepository();

  const catalog = new InMemoryPackCatalog()
    .pack({ ...known(core, 'Player Core'), official: true })
    .pack({ ...known(spells, 'Spells'), readers: [amiri] })
    .pack({ ...known(feats, 'Feats'), readers: [amiri] })
    .pack({ ...known(secret, 'Secret'), readers: [amiri], private: true })
    .pack({ ...known(foreign, 'Foreign'), readers: [ezren] })
    .extend(feats, spells);

  const party = new CampaignPartyService(
    {
      campaigns,
      party: new InMemoryCampaignPartyRepository(campaigns),
      characters: new InMemoryCharacterDirectory(),
      directory,
    },
    clock,
  );

  const services = {
    campaigns: new CampaignService({ campaigns, invites: inviteRepository, directory }, clock),
    invites: new CampaignInviteService(campaigns, inviteRepository, clock),
    party,
    packs: packService(campaigns, clock, catalog),
    variants: variantService(campaigns, clock),
    ruleLimits: ruleLimitService(campaigns, clock),
    itemApprovals: itemApprovalService(campaigns, clock),
    keyItems: keyItemService(campaigns, clock),
    itemTransfers: itemTransferService(campaigns, clock),
    partyStash: partyStashService(campaigns),
  };

  const api = new Elysia().use(problemHandler).use(campaignRoutes(services, new FakeAuthenticator()));

  return routeClient(api);
}

interface PackJson {
  readonly packId: string;
  readonly title: string;
  readonly official: boolean;
  readonly removable: boolean;
  readonly requiredBy: ReadonlyArray<string>;
}

interface PacksJson {
  readonly manageable: boolean;
  readonly enabled: ReadonlyArray<PackJson>;
  readonly candidates: ReadonlyArray<PackJson & { readonly private: boolean }>;
}

function packsOf({ body }: RouteJson): PacksJson {
  // SAFETY: the packs routes answer with `PacksJson`, the shape their response schema describes.
  return body as PacksJson;
}

function problemOf({ body }: RouteJson): Problem {
  // SAFETY: the API's error handler answers failures with an RFC 9457 `Problem` body.
  return body as Problem;
}

/** A campaign run by Amiri with Ezren as a player; its id. */
async function campaign(web: RouteClient): Promise<string> {
  const created = await web.json('POST', '/campaigns', { as: amiri, body: { name: 'Abomination Vaults' } });
  // SAFETY: the create route answers with the new campaign, whose `id` is read here.
  const { id } = created.body as { readonly id: string };
  const issued = await web.json('POST', `/campaigns/${id}/invites`, { as: amiri });
  // SAFETY: the invite route answers with the issued `token`.
  const { token } = issued.body as { readonly token: string };
  await web.send('POST', '/campaigns/join', { as: ezren, body: { token } });

  return id;
}

/** A request the packs routes refuse, as a path under the campaign. */
interface Refusal {
  readonly status: number;
  readonly method: string;
  readonly suffix: string;
  readonly init: RouteRequestInit;
}

const REFUSALS: ReadonlyArray<readonly [string, Refusal]> = [
  [
    'an unreadable pack',
    { status: 404, method: 'POST', suffix: '/packs', init: { as: amiri, body: { packId: foreign } } },
  ],
  [
    'a malformed pack id',
    { status: 422, method: 'POST', suffix: '/packs', init: { as: amiri, body: { packId: 'nope' } } },
  ],
  ['disabling a malformed pack id', { status: 422, method: 'DELETE', suffix: '/packs/nope', init: { as: amiri } }],
  [
    'a player enabling a pack',
    { status: 403, method: 'POST', suffix: '/packs', init: { as: ezren, body: { packId: spells } } },
  ],
  ['a player disabling a pack', { status: 403, method: 'DELETE', suffix: `/packs/${spells}`, init: { as: ezren } }],
  [
    'a stranger enabling a pack',
    { status: 404, method: 'POST', suffix: '/packs', init: { as: stranger, body: { packId: spells } } },
  ],
  ['a stranger listing packs', { status: 404, method: 'GET', suffix: '/packs', init: { as: stranger } }],
];

describe('pack routes', () => {
  test('the GM enables a pack with the packs it extends; a player sees them', async () => {
    const web = app();
    const id = await campaign(web);
    const enabled = await web.json('POST', `/campaigns/${id}/packs`, { as: amiri, body: { packId: feats } });
    expect(enabled.status).toBe(200);
    const asGm = packsOf(enabled);
    expect(asGm.manageable).toBe(true);
    expect(asGm.enabled.map((pack) => [pack.title, pack.removable])).toStrictEqual([
      ['Player Core', false],
      ['Feats', true],
      ['Spells', false],
    ]);
    expect(asGm.enabled.find((pack) => pack.title === 'Spells')?.requiredBy).toStrictEqual(['Feats']);
    expect(asGm.candidates.map((pack) => pack.title)).toStrictEqual(['Secret']);

    const seen = await web.json('GET', `/campaigns/${id}/packs`, { as: ezren });
    const asPlayer = packsOf(seen);
    expect(asPlayer.manageable).toBe(false);
    expect(asPlayer.enabled.map((pack) => pack.title)).toStrictEqual(['Player Core', 'Feats', 'Spells']);
    expect(asPlayer.candidates).toStrictEqual([]);
  });

  test('a private pack is a 409 that says why', async () => {
    const web = app();
    const id = await campaign(web);

    const response = await web.json('POST', `/campaigns/${id}/packs`, { as: amiri, body: { packId: secret } });

    expect(response.status).toBe(409);
    const problem = problemOf(response);
    expect(problem.type).toBe('conflict');
    expect(problem.message).toStrictEqual({ key: 'campaign.packs.private', params: { pack: 'Secret' } });
  });

  test.each(REFUSALS)('%s is refused', async (_label, { status, method, suffix, init }) => {
    const web = app();
    const id = await campaign(web);

    expect(await web.status(method, `/campaigns/${id}${suffix}`, init)).toBe(status);
  });

  test('the GM disables a pack, but not an official one or one another still extends', async () => {
    const web = app();
    const id = await campaign(web);
    await web.send('POST', `/campaigns/${id}/packs`, { as: amiri, body: { packId: feats } });

    const official = await web.json('DELETE', `/campaigns/${id}/packs/${core}`, { as: amiri });
    expect(official.status).toBe(409);
    expect(problemOf(official).message).toStrictEqual({ key: 'campaign.packs.alwaysOnRefusal' });

    const extended = await web.json('DELETE', `/campaigns/${id}/packs/${spells}`, { as: amiri });
    expect(extended.status).toBe(409);
    expect(problemOf(extended).message).toStrictEqual({
      key: 'campaign.packs.requiredByRefusal',
      params: { packs: 'Feats' },
    });

    const disabled = await web.json('DELETE', `/campaigns/${id}/packs/${feats}`, { as: amiri });
    expect(disabled.status).toBe(200);
    expect(packsOf(disabled).enabled.map((pack) => pack.title)).toStrictEqual(['Player Core', 'Spells']);
  });
});
