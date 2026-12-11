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
import type { InMemoryPackCatalog } from '@pioneer/campaign/application';
import { fixedClock } from '@pioneer/shared/kernel';
import type { Clock } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { campaignRoutes } from '../campaign-routes';
import {
  itemApprovalService,
  itemTransferService,
  keyItemService,
  packService,
  partyStashService,
  ruleLimitService,
  variantService,
} from './campaign-pack-fixtures';

/** What a campaign route spec can vary; every part defaults to an empty in-memory one. */
export interface CampaignAppOptions {
  /** Defaults to a fixed clock at 2026-10-10T10:00:00Z. */
  readonly clock?: Clock;
  readonly directory?: InMemoryMemberDirectory;
  readonly characters?: InMemoryCharacterDirectory;
  /** The packs the campaigns can enable; omit for the fixture's default catalog. */
  readonly catalog?: InMemoryPackCatalog;
}

/** A client over the campaign routes wired to in-memory services, signed out until a request names who sends it. */
export function campaignApp({
  clock = fixedClock('2026-10-10T10:00:00Z'),
  directory = new InMemoryMemberDirectory(),
  characters = new InMemoryCharacterDirectory(),
  catalog,
}: CampaignAppOptions = {}): RouteClient {
  const campaigns = new InMemoryCampaignRepository();
  const inviteRepository = new InMemoryCampaignInviteRepository();

  const services = {
    campaigns: new CampaignService({ campaigns, invites: inviteRepository, directory }, clock),
    invites: new CampaignInviteService(campaigns, inviteRepository, clock),
    party: new CampaignPartyService(
      { campaigns, party: new InMemoryCampaignPartyRepository(campaigns), characters, directory },
      clock,
    ),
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
