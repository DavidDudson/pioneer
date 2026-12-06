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
  InMemoryVariantRuleCatalog,
} from '@pioneer/campaign/application';
import { CampaignId, EnabledVariantRuleId, PackTitle, VariantRuleName } from '@pioneer/campaign/domain';
import type { VariantRuleOption } from '@pioneer/campaign/domain';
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

function option(name: string, packTitle: string): VariantRuleOption {
  return {
    variantId: EnabledVariantRuleId.parse(newId()),
    name: VariantRuleName.parse(name),
    packTitle: PackTitle.parse(packTitle),
  };
}

const withoutLevel = option('Proficiency Without Level', 'Core Rules');
const gritty = option('Gritty Healing', 'Table Rules');

const EnabledRule = z.object({ name: z.string(), packTitle: z.string() });
const AvailableRule = z.object({ name: z.string() });

const VariantRules = z.object({
  manageable: z.boolean(),
  enabled: z.array(EnabledRule),
  available: z.array(AvailableRule),
});

/** The routes over a campaign run by Amiri with Ezren as a player, offering both variant rules. */
interface SetUp {
  readonly web: RouteClient;
  /** The campaign's variant rules path. */
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-14T10:00:00Z');
  const campaigns = new InMemoryCampaignRepository();
  const directory = new InMemoryMemberDirectory().name(amiri, 'Amiri').name(ezren, 'Ezren');
  const inviteRepository = new InMemoryCampaignInviteRepository();
  const catalog = new InMemoryVariantRuleCatalog();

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
    variants: variantService(campaigns, clock, catalog),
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
  catalog.offer(CampaignId.parse(id), [withoutLevel, gritty]);

  return { web, path: `/campaigns/${id}/variant-rules` };
}

/** One status case: what is sent, to which path after the base path, and the status it earns. */
interface Case {
  readonly name: string;
  readonly status: number;
  readonly method: string;
  readonly suffix: string;
  readonly init: RouteRequestInit;
}

describe('variant rule routes', () => {
  test('the GM enables a variant rule; a player sees it', async () => {
    const { web, path } = await setUp();

    const enabled = await web.send('POST', path, { as: amiri, body: { variantId: withoutLevel.variantId } });
    expect(enabled.status).toBe(200);
    const asGm = VariantRules.parse(await enabled.json());
    expect(asGm.manageable).toBe(true);
    expect(asGm.enabled.map(({ name, packTitle }) => [name, packTitle])).toStrictEqual([
      ['Proficiency Without Level', 'Core Rules'],
    ]);
    expect(asGm.available.map(({ name }) => name)).toStrictEqual(['Gritty Healing']);

    const seen = await web.json('GET', path, { as: ezren });
    const asPlayer = VariantRules.parse(seen.body);
    expect(asPlayer.manageable).toBe(false);
    expect(asPlayer.enabled.map(({ name }) => name)).toStrictEqual(['Proficiency Without Level']);
    expect(asPlayer.available).toStrictEqual([]);
  });

  test('the GM disables a variant rule', async () => {
    const { web, path } = await setUp();
    await web.status('POST', path, { as: amiri, body: { variantId: gritty.variantId } });

    const disabled = await web.send('DELETE', `${path}/${gritty.variantId}`, { as: amiri });
    expect(disabled.status).toBe(200);
    expect(VariantRules.parse(await disabled.json()).enabled).toStrictEqual([]);
  });

  test.each<Case>([
    {
      name: 'a variant rule no pack in use defines',
      status: 404,
      method: 'POST',
      suffix: '',
      init: { as: amiri, body: { variantId: newId() } },
    },
    {
      name: 'a malformed id when enabling',
      status: 422,
      method: 'POST',
      suffix: '',
      init: { as: amiri, body: { variantId: 'nope' } },
    },
    { name: 'a malformed id when disabling', status: 422, method: 'DELETE', suffix: '/nope', init: { as: amiri } },
    {
      name: 'a player enabling',
      status: 403,
      method: 'POST',
      suffix: '',
      init: { as: ezren, body: { variantId: gritty.variantId } },
    },
    { name: 'a player disabling', status: 403, method: 'DELETE', suffix: `/${gritty.variantId}`, init: { as: ezren } },
    {
      name: 'a stranger enabling',
      status: 404,
      method: 'POST',
      suffix: '',
      init: { as: stranger, body: { variantId: gritty.variantId } },
    },
    { name: 'a stranger reading', status: 404, method: 'GET', suffix: '', init: { as: stranger } },
  ])('$name is a $status', async ({ status, method, suffix, init }) => {
    const { web, path } = await setUp();

    expect(await web.status(method, `${path}${suffix}`, init)).toBe(status);
  });
});
