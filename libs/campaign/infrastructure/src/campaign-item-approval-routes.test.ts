import { describe, expect, test } from 'bun:test';

import {
  CampaignInviteService,
  CampaignPartyService,
  CampaignService,
  InMemoryCampaignInviteRepository,
  InMemoryCampaignPartyRepository,
  InMemoryCampaignRepository,
  InMemoryCharacterDirectory,
  InMemoryFlaggedItems,
  InMemoryMemberDirectory,
} from '@pioneer/campaign/application';
import {
  CampaignId,
  CharacterId,
  FlaggedItem,
  ItemRule,
  ReviewedCount,
  ReviewedItemId,
} from '@pioneer/campaign/domain';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteJson, RouteRequestInit } from '@pioneer/shared/server/testing';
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
const kyra = CharacterId.parse(newId());
const caliburn = ReviewedItemId.parse(newId());

const FlaggedLine = z.object({ item: z.string(), rule: z.string() });
const ApprovedLine = z.object({ item: z.string(), approval: z.string(), approvedCount: z.number() });

const Review = z.object({
  manageable: z.boolean(),
  needsReview: z.array(FlaggedLine),
  approved: z.array(ApprovedLine),
});

type Review = z.infer<typeof Review>;

/** The routes over a campaign run by Amiri with Ezren as a player, whose party has Kyra's Caliburn with seven property runes. */
interface SetUp {
  readonly web: RouteClient;
  /** The campaign's item approvals path. */
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-17T10:00:00Z');
  const campaigns = new InMemoryCampaignRepository();
  const directory = new InMemoryMemberDirectory().name(amiri, 'Amiri').name(ezren, 'Ezren');
  const inviteRepository = new InMemoryCampaignInviteRepository();
  const flagged = new InMemoryFlaggedItems();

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
    itemApprovals: itemApprovalService(campaigns, clock, flagged),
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
  flagged.flag(CampaignId.parse(id), [
    FlaggedItem.parse({
      character: kyra,
      characterName: 'Kyra',
      item: caliburn,
      itemName: 'Caliburn',
      rule: ItemRule.PropertyRunes,
      count: ReviewedCount.parse(7),
    }),
  ]);

  return { web, path: `/campaigns/${id}/item-approvals` };
}

/** The review in a route's answer. */
function reviewIn({ body }: RouteJson): Review {
  return Review.parse(body);
}

const approving = { character: kyra, item: caliburn, rule: ItemRule.PropertyRunes };

/** One status case: what is sent, to which path after the base path, and the status it earns. */
interface Case {
  readonly name: string;
  readonly status: number;
  readonly method: string;
  readonly suffix: string;
  readonly init: RouteRequestInit;
}

describe('item approval routes', () => {
  test('the GM sees what needs review, approves it, and revokes it; a player sees the approved item', async () => {
    const { web, path } = await setUp();
    const before = reviewIn(await web.json('GET', path, { as: amiri }));
    expect(before.needsReview.map(({ item }) => item)).toStrictEqual([caliburn]);

    const approved = await web.send('POST', path, { as: amiri, body: approving });
    expect(approved.status).toBe(200);
    const review = Review.parse(await approved.json());
    expect([review.needsReview, review.approved.map(({ approvedCount }) => approvedCount)]).toStrictEqual([[], [7]]);

    const seen = reviewIn(await web.json('GET', path, { as: ezren }));
    expect([seen.manageable, seen.needsReview, seen.approved.map(({ item }) => item)]).toStrictEqual([
      false,
      [],
      [caliburn],
    ]);

    const approval = review.approved.map((each) => each.approval).join(',');
    const after = reviewIn(await web.json('DELETE', `${path}/${approval}`, { as: amiri }));
    expect(after.needsReview.map(({ item }) => item)).toStrictEqual([caliburn]);
  });

  test.each<Case>([
    { name: 'a player approving', status: 403, method: 'POST', suffix: '', init: { as: ezren, body: approving } },
    { name: 'a player revoking', status: 403, method: 'DELETE', suffix: `/${newId()}`, init: { as: ezren } },
    { name: 'a non-member reading', status: 404, method: 'GET', suffix: '', init: { as: stranger } },
    {
      name: 'a non-member approving',
      status: 404,
      method: 'POST',
      suffix: '',
      init: { as: stranger, body: approving },
    },
    { name: 'no user reading', status: 401, method: 'GET', suffix: '', init: {} },
  ])('$name is a $status', async ({ status, method, suffix, init }) => {
    const { web, path } = await setUp();

    expect(await web.status(method, `${path}${suffix}`, init)).toBe(status);
  });

  test.each([
    ['an item that is not flagged', { ...approving, item: newId() }, 404],
    ['a rule the item does not break', { ...approving, rule: ItemRule.Hands }, 404],
    ['a rule that is not one', { ...approving, rule: 'spoons' }, 422],
  ])('approving %s is a %i', async (_name, body, status) => {
    const { web, path } = await setUp();

    expect(await web.status('POST', path, { as: amiri, body })).toBe(status);
  });
});
