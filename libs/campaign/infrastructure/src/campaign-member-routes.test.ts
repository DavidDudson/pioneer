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
const seelah = UserId.parse(newId());
const stranger = UserId.parse(newId());

function app(): RouteClient {
  const clock = fixedClock('2026-10-10T10:00:00Z');
  const campaigns = new InMemoryCampaignRepository();
  const directory = new InMemoryMemberDirectory().name(amiri, 'Amiri').name(ezren, 'Ezren').name(seelah, 'Seelah');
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

interface MemberJson {
  readonly id: string;
  readonly userId: string;
  readonly role: string;
}

interface RosterJson {
  readonly viewerRole: string;
  readonly members: ReadonlyArray<MemberJson>;
}

function rosterOf({ body }: RouteJson): RosterJson {
  // SAFETY: the roster routes answer with `RosterJson`, the shape their response schema describes.
  return body as RosterJson;
}

function problemOf({ body }: RouteJson): Problem {
  // SAFETY: the API's error handler answers failures with an RFC 9457 `Problem` body.
  return body as Problem;
}

/** A campaign run by Amiri with Ezren and Seelah as players, joined through an invite. */
interface Party {
  readonly web: RouteClient;
  readonly id: string;
  readonly memberIds: ReadonlyMap<UserId, string>;
  /** The invite everyone joined with, still open. */
  readonly token: string;
}

async function party(): Promise<Party> {
  const web = app();
  const created = await web.json('POST', '/campaigns', { as: amiri, body: { name: 'Abomination Vaults' } });
  // SAFETY: the create route answers with the new campaign, whose `id` is read here.
  const { id } = created.body as { readonly id: string };
  const issued = await web.json('POST', `/campaigns/${id}/invites`, { as: amiri });
  // SAFETY: the invite route answers with the issued `token`.
  const { token } = issued.body as { readonly token: string };
  await web.send('POST', '/campaigns/join', { as: ezren, body: { token } });
  await web.send('POST', '/campaigns/join', { as: seelah, body: { token } });
  const roster = rosterOf(await web.json('GET', `/campaigns/${id}/members`, { as: amiri }));
  const memberIds = new Map(roster.members.map((member) => [UserId.parse(member.userId), member.id] as const));

  return { web, id, memberIds, token };
}

function memberId({ memberIds }: Party, userId: UserId): string {
  const found = memberIds.get(userId);

  if (found === undefined) {
    throw new Error(`No member ${userId}`);
  }

  return found;
}

/** A request the member routes refuse, built from the campaign it is sent to. */
interface Refusal {
  readonly status: number;
  readonly method: string;
  readonly path: (vaults: Party) => string;
  readonly init: (vaults: Party) => RouteRequestInit;
}

function removing(as: UserId, status: number): Refusal {
  return {
    status,
    method: 'DELETE',
    path: (vaults) => `/campaigns/${vaults.id}/members/${memberId(vaults, seelah)}`,
    init: () => ({ as }),
  };
}

function handingOver(as: UserId, status: number, target: (vaults: Party) => string): Refusal {
  return {
    status,
    method: 'POST',
    path: (vaults) => `/campaigns/${vaults.id}/gm`,
    init: (vaults) => ({ as, body: { memberId: target(vaults) } }),
  };
}

const REFUSALS: ReadonlyArray<readonly [string, Refusal]> = [
  ['a player removing a member', removing(ezren, 403)],
  ['a stranger removing a member', removing(stranger, 404)],
  ['a player handing over the GM role', handingOver(ezren, 403, (vaults) => memberId(vaults, seelah))],
  ['handing the role to someone not in the campaign', handingOver(amiri, 404, () => newId())],
  ['handing the role to a malformed id', handingOver(amiri, 422, () => 'nope')],
  [
    'a stranger leaving',
    {
      status: 404,
      method: 'POST',
      path: (vaults) => `/campaigns/${vaults.id}/leave`,
      init: () => ({ as: stranger }),
    },
  ],
];

describe('member routes', () => {
  test('the GM removes a player, who then gets a 404 on the campaign', async () => {
    const vaults = await party();
    const { web } = vaults;

    const removed = await web.json('DELETE', `/campaigns/${vaults.id}/members/${memberId(vaults, ezren)}`, {
      as: amiri,
    });

    expect(removed.status).toBe(200);
    expect(rosterOf(removed).members.map((member) => member.userId)).toStrictEqual([amiri, seelah]);
    expect(await web.status('GET', `/campaigns/${vaults.id}`, { as: ezren })).toBe(404);
  });

  test('removing a player revokes the open invites, so they cannot rejoin with the old link', async () => {
    const vaults = await party();
    const { web } = vaults;
    await web.send('DELETE', `/campaigns/${vaults.id}/members/${memberId(vaults, ezren)}`, { as: amiri });

    expect(await web.status('POST', '/campaigns/join', { as: ezren, body: { token: vaults.token } })).toBe(410);
    const open = await web.json('GET', `/campaigns/${vaults.id}/invites`, { as: amiri });
    expect(open.body).toStrictEqual([]);
  });

  test('a player who left may rejoin with a link that still works', async () => {
    const { web, id, token } = await party();
    await web.send('POST', `/campaigns/${id}/leave`, { as: seelah });

    expect(await web.status('POST', '/campaigns/join', { as: seelah, body: { token } })).toBe(200);
  });

  test('removing the GM is a 403 that says why', async () => {
    const vaults = await party();

    const response = await vaults.web.json('DELETE', `/campaigns/${vaults.id}/members/${memberId(vaults, amiri)}`, {
      as: amiri,
    });

    expect(response.status).toBe(403);
    expect(problemOf(response).message).toStrictEqual({ key: 'campaign.members.gmNotRemovable' });
  });

  test.each(REFUSALS)('%s is refused', async (_label, { status, method, path, init }) => {
    const vaults = await party();

    expect(await vaults.web.status(method, path(vaults), init(vaults))).toBe(status);
  });

  test('the GM hands the role over and becomes a player', async () => {
    const vaults = await party();
    const { web, id } = vaults;

    const response = await web.json('POST', `/campaigns/${id}/gm`, {
      as: amiri,
      body: { memberId: memberId(vaults, ezren) },
    });

    expect(response.status).toBe(200);
    const roster = rosterOf(response);
    expect(roster.viewerRole).toBe('player');
    expect(roster.members.map((member) => [member.userId, member.role])).toStrictEqual([
      [amiri, 'player'],
      [ezren, 'gm'],
      [seelah, 'player'],
    ]);

    const got = await web.json('GET', `/campaigns/${id}`, { as: ezren });
    expect(got.body).toMatchObject({ gmId: ezren });
  });

  test('a player leaves; the GM is told to hand the role over first', async () => {
    const { web, id } = await party();
    const left = await web.json('POST', `/campaigns/${id}/leave`, { as: seelah });
    expect(left.status).toBe(200);
    expect(left.body).toStrictEqual({});

    const listed = await web.json('GET', '/campaigns', { as: seelah });
    expect(listed.body).toMatchObject({ items: [] });

    const gm = await web.json('POST', `/campaigns/${id}/leave`, { as: amiri });
    expect(gm.status).toBe(403);
    expect(problemOf(gm).message).toStrictEqual({ key: 'campaign.members.gmCannotLeave' });
  });
});
