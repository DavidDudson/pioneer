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
} from '@pioneer/campaign/application';
import { INVITE_LIFETIME } from '@pioneer/campaign/domain';
import { newId, UserId } from '@pioneer/shared/kernel';
import type { Clock, Problem } from '@pioneer/shared/kernel';
import { ManualClock } from '@pioneer/shared/kernel/testing';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteJson } from '@pioneer/shared/server/testing';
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
const seelah = UserId.parse(newId());

function app(clock: Clock = new ManualClock('2026-10-10T10:00:00Z')): RouteClient {
  const campaigns = new InMemoryCampaignRepository();
  const directory = new InMemoryMemberDirectory().name(amiri, 'Amiri').name(ezren, 'Ezren');
  const inviteRepository = new InMemoryCampaignInviteRepository();
  const service = new CampaignService({ campaigns, invites: inviteRepository, directory }, clock);
  const invites = new CampaignInviteService(campaigns, inviteRepository, clock);

  const partyService = new CampaignPartyService(
    {
      campaigns,
      party: new InMemoryCampaignPartyRepository(campaigns),
      characters: new InMemoryCharacterDirectory(),
      directory,
    },
    clock,
  );

  const api = new Elysia().use(problemHandler).use(
    campaignRoutes(
      {
        campaigns: service,
        invites,
        party: partyService,
        packs: packService(campaigns, clock),
        variants: variantService(campaigns, clock),
        ruleLimits: ruleLimitService(campaigns, clock),
        itemApprovals: itemApprovalService(campaigns, clock),
        keyItems: keyItemService(campaigns, clock),
        itemTransfers: itemTransferService(campaigns, clock),
        partyStash: partyStashService(campaigns),
      },
      new FakeAuthenticator(),
    ),
  );

  return routeClient(api);
}

interface InviteJson {
  readonly id: string;
  readonly expiresAt: string;
  readonly revokedAt?: string;
}

interface IssuedJson {
  readonly invite: InviteJson;
  readonly token: string;
}

interface RosterJson {
  readonly viewerRole: string;
  readonly members: ReadonlyArray<{ readonly displayName: string; readonly role: string }>;
}

function issuedOf({ body }: RouteJson): IssuedJson {
  // SAFETY: the invite route answers with `IssuedJson`, the shape its response schema describes.
  return body as IssuedJson;
}

function rosterOf({ body }: RouteJson): RosterJson {
  // SAFETY: the roster route answers with `RosterJson`, the shape its response schema describes.
  return body as RosterJson;
}

function problemOf({ body }: RouteJson): Problem {
  // SAFETY: the API's error handler answers failures with an RFC 9457 `Problem` body.
  return body as Problem;
}

/** A campaign run by Amiri, and an invite to it. */
interface CampaignWithInvite {
  readonly web: RouteClient;
  readonly id: string;
  readonly issued: IssuedJson;
}

async function campaignWithInvite(clock?: Clock): Promise<CampaignWithInvite> {
  const web = app(clock);
  const created = await web.json('POST', '/campaigns', { as: amiri, body: { name: 'Abomination Vaults' } });
  // SAFETY: the create route answers with the new campaign, whose `id` is read here.
  const { id } = created.body as { readonly id: string };
  const issued = issuedOf(await web.json('POST', `/campaigns/${id}/invites`, { as: amiri }));

  return { web, id, issued };
}

/** A request the invite routes refuse, built from the campaign it is sent to. */
interface Refusal {
  readonly status: number;
  readonly method: string;
  readonly path: (campaign: CampaignWithInvite) => string;
  readonly as: UserId;
}

const REFUSALS: ReadonlyArray<readonly [string, Refusal]> = [
  [
    'a player creating an invite',
    { status: 403, method: 'POST', path: ({ id }) => `/campaigns/${id}/invites`, as: ezren },
  ],
  [
    'a player revoking an invite',
    {
      status: 403,
      method: 'DELETE',
      path: ({ id, issued }) => `/campaigns/${id}/invites/${issued.invite.id}`,
      as: ezren,
    },
  ],
  [
    'a stranger listing invites',
    { status: 404, method: 'GET', path: ({ id }) => `/campaigns/${id}/invites`, as: seelah },
  ],
  [
    'a stranger reading the roster',
    { status: 404, method: 'GET', path: ({ id }) => `/campaigns/${id}/members`, as: seelah },
  ],
];

describe('invite routes', () => {
  test('the GM creates an invite, a user joins with it, and the roster names both', async () => {
    const { web, id, issued } = await campaignWithInvite();
    expect(issued.invite.expiresAt).toBe('2026-10-17T10:00:00.000Z');
    expect(Object.keys(issued.invite)).not.toContain('tokenHash');

    const listed = await web.json('GET', `/campaigns/${id}/invites`, { as: amiri });
    expect(listed.body).toStrictEqual([issued.invite]);

    const joined = await web.json('POST', '/campaigns/join', { as: ezren, body: { token: issued.token } });
    expect(joined.status).toBe(200);
    expect(joined.body).toMatchObject({ id });

    const roster = rosterOf(await web.json('GET', `/campaigns/${id}/members`, { as: ezren }));
    expect(roster.viewerRole).toBe('player');
    expect(roster.members.map(({ displayName, role }) => [displayName, role])).toStrictEqual([
      ['Amiri', 'gm'],
      ['Ezren', 'player'],
    ]);
  });

  test('joining twice is the same campaign, not an error', async () => {
    const { web, issued } = await campaignWithInvite();
    const join = { as: ezren, body: { token: issued.token } };
    const first = await web.json('POST', '/campaigns/join', join);
    const second = await web.json('POST', '/campaigns/join', join);

    expect(second.status).toBe(200);
    expect(second.body).toStrictEqual(first.body);
  });

  test('a revoked invite is a 410 with its own message', async () => {
    const { web, id, issued } = await campaignWithInvite();
    const revoked = await web.json('DELETE', `/campaigns/${id}/invites/${issued.invite.id}`, { as: amiri });
    expect(revoked.body).toMatchObject({ revokedAt: '2026-10-10T10:00:00.000Z' });

    const response = await web.json('POST', '/campaigns/join', { as: ezren, body: { token: issued.token } });
    expect(response.status).toBe(410);
    const problem = problemOf(response);
    expect(problem.type).toBe('gone');
    expect(problem.message).toStrictEqual({ key: 'campaign.join.revokedInvite' });
  });

  test('an expired invite is a 410 with its own message', async () => {
    const clock = new ManualClock('2026-10-10T10:00:00Z');
    const { web, issued } = await campaignWithInvite(clock);
    clock.advance(INVITE_LIFETIME);

    const response = await web.json('POST', '/campaigns/join', { as: ezren, body: { token: issued.token } });
    expect(response.status).toBe(410);
    const problem = problemOf(response);
    expect(problem.type).toBe('gone');
    expect(problem.message).toStrictEqual({ key: 'campaign.join.expiredInvite' });
  });

  test('an unknown token is a 404 with its own message', async () => {
    const response = await app().json('POST', '/campaigns/join', { as: ezren, body: { token: 'A'.repeat(43) } });

    expect(response.status).toBe(404);
    expect(problemOf(response).message).toStrictEqual({ key: 'campaign.join.unknownInvite' });
  });

  test('a malformed token is a 422', async () => {
    expect(await app().status('POST', '/campaigns/join', { as: ezren, body: { token: 'short' } })).toBe(422);
  });

  test.each(REFUSALS)('%s is refused', async (_label, { status, method, path, as }) => {
    const campaign = await campaignWithInvite();
    await campaign.web.send('POST', '/campaigns/join', { as: ezren, body: { token: campaign.issued.token } });

    expect(await campaign.web.status(method, path(campaign), { as })).toBe(status);
  });
});
