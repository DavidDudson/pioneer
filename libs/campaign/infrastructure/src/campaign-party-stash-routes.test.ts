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
  InMemoryPartyStashKeeper,
} from '@pioneer/campaign/application';
import { CharacterId, PartyStashQuantity, ReviewedItemId, ReviewedName } from '@pioneer/campaign/domain';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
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

const rope = {
  id: ReviewedItemId.parse(newId()),
  name: ReviewedName.parse('Rope'),
  quantity: PartyStashQuantity.parse(1),
};

function table(): RouteClient {
  const clock = fixedClock('2026-10-17T10:00:00Z');
  const campaigns = new InMemoryCampaignRepository();
  const directory = new InMemoryMemberDirectory().name(amiri, 'Amiri').name(ezren, 'Ezren');
  const inviteRepository = new InMemoryCampaignInviteRepository();
  const party = new InMemoryCampaignPartyRepository(campaigns);
  const characters = new InMemoryCharacterDirectory().character({ id: kyra, ownerId: ezren, name: 'Kyra' });

  const services = {
    campaigns: new CampaignService({ campaigns, invites: inviteRepository, directory }, clock),
    invites: new CampaignInviteService(campaigns, inviteRepository, clock),
    party: new CampaignPartyService({ campaigns, party, characters, directory }, clock),
    packs: packService(campaigns, clock),
    variants: variantService(campaigns, clock),
    ruleLimits: ruleLimitService(campaigns, clock),
    itemApprovals: itemApprovalService(campaigns, clock),
    keyItems: keyItemService(campaigns, clock, { party, characters }),
    itemTransfers: itemTransferService(campaigns, clock, { party, characters }),
    partyStash: partyStashService(campaigns, {
      party,
      characters,
      stash: new InMemoryPartyStashKeeper().stashHolds(rope),
    }),
  };

  const api = new Elysia().use(problemHandler).use(campaignRoutes(services, new FakeAuthenticator()));

  return routeClient(api);
}

/** A campaign run by Amiri that Ezren has joined; its stash path. */
async function campaign(web: RouteClient): Promise<string> {
  const created = await web.json('POST', '/campaigns', { as: amiri, body: { name: 'Abomination Vaults' } });
  const { id } = z.object({ id: z.string() }).parse(created.body);
  const issued = await web.json('POST', `/campaigns/${id}/invites`, { as: amiri });
  const { token } = z.object({ token: z.string() }).parse(issued.body);
  await web.status('POST', '/campaigns/join', { as: ezren, body: { token } });

  return `/campaigns/${id}/party-stash`;
}

describe('party stash routes', () => {
  test('every member reads the stash', async () => {
    const web = table();
    const path = await campaign(web);

    const member = await web.json('GET', path, { as: ezren });

    expect(member).toStrictEqual({
      status: 200,
      body: { lines: [{ id: rope.id, name: 'Rope', quantity: 1 }], characters: [] },
    });
  });

  test.each([
    ['a signed-out request', 401, {}],
    ['someone outside the campaign', 404, { as: stranger }],
  ])('reading the stash as %s is a %i', async (_name, status, init) => {
    const web = table();
    const path = await campaign(web);

    expect(await web.status('GET', path, init)).toBe(status);
  });

  test.each([
    ['deposit', { from: kyra, item: rope.id }],
    ['take', { to: kyra, item: rope.id }],
  ])('a character outside the party cannot %s (404)', async (action, body) => {
    const web = table();
    const path = await campaign(web);

    expect(await web.status('POST', `${path}/${action}`, { as: ezren, body })).toBe(404);
  });
});
