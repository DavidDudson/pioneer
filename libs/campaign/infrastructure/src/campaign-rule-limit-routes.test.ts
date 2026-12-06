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
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteRequestInit } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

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

const Limit = z.object({ limit: z.string(), value: z.number(), custom: z.boolean() });
const RuleLimits = z.object({ manageable: z.boolean(), limits: z.array(Limit) });

/** The routes over a campaign run by Amiri with Ezren as a player. */
interface SetUp {
  readonly web: RouteClient;
  /** The campaign's rule limits path. */
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-17T10:00:00Z');
  const campaigns = new InMemoryCampaignRepository();
  const directory = new InMemoryMemberDirectory().name(amiri, 'Amiri').name(ezren, 'Ezren');
  const inviteRepository = new InMemoryCampaignInviteRepository();

  const services = {
    campaigns: new CampaignService({ campaigns, invites: inviteRepository, directory }, clock),
    invites: new CampaignInviteService(campaigns, inviteRepository, clock),
    party: new CampaignPartyService(
      {
        campaigns,
        party: new InMemoryCampaignPartyRepository(campaigns),
        characters: new InMemoryCharacterDirectory(),
        directory,
      },
      clock,
    ),
    packs: packService(campaigns, clock),
    variants: variantService(campaigns, clock),
    ruleLimits: ruleLimitService(campaigns, clock),
    itemApprovals: itemApprovalService(campaigns, clock),
    keyItems: keyItemService(campaigns, clock),
    itemTransfers: itemTransferService(campaigns, clock),
    partyStash: partyStashService(campaigns),
  };

  const api = new Elysia().use(problemHandler).use(campaignRoutes(services, new FakeAuthenticator()));

  const web = routeClient(api);
  const created = await web.json('POST', '/campaigns', { as: amiri, body: { name: 'Abomination Vaults' } });
  const { id } = z.object({ id: z.string() }).parse(created.body);
  const issued = await web.json('POST', `/campaigns/${id}/invites`, { as: amiri });
  const { token } = z.object({ token: z.string() }).parse(issued.body);
  await web.status('POST', '/campaigns/join', { as: ezren, body: { token } });

  return { web, path: `/campaigns/${id}/rule-limits` };
}

function invested(limits: z.infer<typeof RuleLimits>): number | undefined {
  return limits.limits.find(({ limit }) => limit === 'investedMax')?.value;
}

/** One status case: what is sent, to which path after the base path, and the status it earns. */
interface Case {
  readonly name: string;
  readonly status: number;
  readonly method: string;
  readonly suffix: string;
  readonly init: RouteRequestInit;
}

describe('rule limit routes', () => {
  test('the GM sets a limit and resets it; a player sees it', async () => {
    const { web, path } = await setUp();

    const set = await web.send('POST', `${path}/investedMax`, { as: amiri, body: { value: 12 } });
    expect(set.status).toBe(200);
    const limits = RuleLimits.parse(await set.json());
    expect(invested(limits)).toBe(12);

    const seen = await web.json('GET', path, { as: ezren });
    const asPlayer = RuleLimits.parse(seen.body);
    expect([asPlayer.manageable, invested(asPlayer)]).toStrictEqual([false, 12]);

    const reset = await web.json('DELETE', `${path}/investedMax`, { as: amiri });
    expect(invested(RuleLimits.parse(reset.body))).toBe(10);
  });

  test.each<Case>([
    {
      name: 'a player setting',
      status: 403,
      method: 'POST',
      suffix: '/investedMax',
      init: { as: ezren, body: { value: 12 } },
    },
    { name: 'a player resetting', status: 403, method: 'DELETE', suffix: '/investedMax', init: { as: ezren } },
    { name: 'a non-member reading', status: 404, method: 'GET', suffix: '', init: { as: stranger } },
    {
      name: 'a non-member setting',
      status: 404,
      method: 'POST',
      suffix: '/investedMax',
      init: { as: stranger, body: { value: 12 } },
    },
    { name: 'no user reading', status: 401, method: 'GET', suffix: '', init: {} },
    {
      name: 'a number past the ceiling',
      status: 422,
      method: 'POST',
      suffix: '/investedMax',
      init: { as: amiri, body: { value: 101 } },
    },
    { name: 'zero', status: 422, method: 'POST', suffix: '/investedMax', init: { as: amiri, body: { value: 0 } } },
    {
      name: 'an unknown limit',
      status: 422,
      method: 'POST',
      suffix: '/spoons',
      init: { as: amiri, body: { value: 3 } },
    },
  ])('$name is a $status', async ({ status, method, suffix, init }) => {
    const { web, path } = await setUp();

    expect(await web.status(method, `${path}${suffix}`, init)).toBe(status);
  });
});
