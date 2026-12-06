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
import { CharacterId } from '@pioneer/campaign/domain';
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
const mordred = CharacterId.parse(newId());

function table(): RouteClient {
  const clock = fixedClock('2026-10-17T10:00:00Z');
  const campaigns = new InMemoryCampaignRepository();
  const directory = new InMemoryMemberDirectory().name(amiri, 'Amiri').name(ezren, 'Ezren');
  const inviteRepository = new InMemoryCampaignInviteRepository();
  const party = new InMemoryCampaignPartyRepository(campaigns);

  const characters = new InMemoryCharacterDirectory()
    .character({ id: kyra, ownerId: ezren, name: 'Kyra' })
    .character({ id: mordred, ownerId: ezren, name: 'Mordred' });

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
    partyStash: partyStashService(campaigns),
  };

  const api = new Elysia().use(problemHandler).use(campaignRoutes(services, new FakeAuthenticator()));

  return routeClient(api);
}

const Runes = z.object({ property: z.array(z.unknown()) });

const KeyItem = z.object({
  id: z.string(),
  name: z.string(),
  holder: z.string().optional(),
  runes: Runes,
});

const KeyItems = z.object({ manageable: z.boolean(), keyItems: z.array(KeyItem) });

type KeyItems = z.infer<typeof KeyItems>;

const PROPERTY_RUNES = ['Flaming', 'Frost', 'Shock', 'Corrosive', 'Ghost Touch', 'Grievous'];

const caliburn = {
  name: 'Caliburn',
  base: { item: newId(), name: 'Longsword' },
  runes: { potency: 3, property: PROPERTY_RUNES.map((name) => ({ rune: newId(), name })) },
  notes: 'Drawn from the stone.',
};

/** The key items in a route's answer. */
function keyItemsOf({ body }: RouteJson): KeyItems {
  return KeyItems.parse(body);
}

/** A campaign run by Amiri with Ezren as a player, whose Kyra and Mordred are in the party; its key items path. */
async function campaign(web: RouteClient): Promise<string> {
  const created = await web.json('POST', '/campaigns', { as: amiri, body: { name: 'Abomination Vaults' } });
  const { id } = z.object({ id: z.string() }).parse(created.body);
  const issued = await web.json('POST', `/campaigns/${id}/invites`, { as: amiri });
  const { token } = z.object({ token: z.string() }).parse(issued.body);
  await web.status('POST', '/campaigns/join', { as: ezren, body: { token } });
  await Promise.all(
    [kyra, mordred].map(async (characterId) =>
      web.status('POST', `/campaigns/${id}/characters`, { as: ezren, body: { characterId } }),
    ),
  );

  return `/campaigns/${id}/key-items`;
}

/** Ezren reads the key items at `path` narrowed by `filters`. */
async function filtered(web: RouteClient, path: string, filters: ReadonlyArray<unknown>): Promise<Response> {
  const query = encodeURIComponent(JSON.stringify(filters));

  return web.send('GET', `${path}?filters=${query}`, { as: ezren });
}

/** The routes over a campaign with Caliburn created in it. */
interface SetUp {
  readonly web: RouteClient;
  /** The key items path. */
  readonly path: string;
  /** Caliburn's id. */
  readonly keyItem: string;
}

async function setUp(): Promise<SetUp> {
  const web = table();
  const path = await campaign(web);
  const list = keyItemsOf(await web.json('POST', path, { as: amiri, body: caliburn }));

  return { web, path, keyItem: list.keyItems.map((each) => each.id).join(',') };
}

/** One status case: what is sent, to which path after the base path, and the status it earns. */
interface Case {
  readonly name: string;
  readonly status: number;
  readonly method: string;
  readonly suffix: string;
  readonly init: RouteRequestInit;
}

describe('key item routes', () => {
  test('the GM creates Caliburn runes and all; a player reads it', async () => {
    const { web, path } = await setUp();

    const seen = keyItemsOf(await web.json('GET', path, { as: ezren }));

    expect(seen.manageable).toBe(false);
    expect(seen.keyItems.map((each) => each.name)).toStrictEqual(['Caliburn']);
    expect(seen.keyItems.map((each) => each.runes.property.length)).toStrictEqual([PROPERTY_RUNES.length]);
  });

  test('the GM gives, transfers, takes back and archives it', async () => {
    const { web, path, keyItem } = await setUp();
    const holder = `${path}/${keyItem}/holder`;

    const given = keyItemsOf(await web.json('POST', holder, { as: amiri, body: { characterId: kyra } }));
    const moved = keyItemsOf(await web.json('POST', holder, { as: amiri, body: { characterId: mordred } }));
    const back = keyItemsOf(await web.json('DELETE', holder, { as: amiri }));
    const archived = keyItemsOf(await web.json('POST', `${path}/${keyItem}/archive`, { as: amiri }));

    expect(given.keyItems.map((each) => each.holder)).toStrictEqual([kyra]);
    expect(moved.keyItems.map((each) => each.holder)).toStrictEqual([mordred]);
    expect(back.keyItems.map((each) => each.holder)).toStrictEqual([undefined]);
    expect(archived.keyItems).toStrictEqual([]);
  });
  test.each<Case>([
    { name: 'a player creating', status: 403, method: 'POST', suffix: '', init: { as: ezren, body: caliburn } },
    {
      name: 'a player giving',
      status: 403,
      method: 'POST',
      suffix: '/$item/holder',
      init: { as: ezren, body: { characterId: kyra } },
    },
    { name: 'a player taking back', status: 403, method: 'DELETE', suffix: '/$item/holder', init: { as: ezren } },
    { name: 'a player archiving', status: 403, method: 'POST', suffix: '/$item/archive', init: { as: ezren } },
    { name: 'a non-member reading', status: 404, method: 'GET', suffix: '', init: { as: stranger } },
    { name: 'a non-member creating', status: 404, method: 'POST', suffix: '', init: { as: stranger, body: caliburn } },
    { name: 'no user reading', status: 401, method: 'GET', suffix: '', init: {} },
    {
      name: 'a character outside the party',
      status: 404,
      method: 'POST',
      suffix: '/$item/holder',
      init: { as: amiri, body: { characterId: newId() } },
    },
    {
      name: 'an unknown key item',
      status: 404,
      method: 'POST',
      suffix: `/${newId()}/holder`,
      init: { as: amiri, body: { characterId: kyra } },
    },
    {
      name: 'an empty name',
      status: 422,
      method: 'POST',
      suffix: '',
      init: { as: amiri, body: { ...caliburn, name: '  ' } },
    },
  ])('$name is a $status', async ({ status, method, suffix, init }) => {
    const { web, path, keyItem } = await setUp();

    expect(await web.status(method, `${path}${suffix.replace('$item', keyItem)}`, init)).toBe(status);
  });

  describe('filters', () => {
    /** Caliburn held by Kyra and Aegis in the party stash; the key items path. */
    async function heldByKyra(): Promise<SetUp> {
      const arranged = await setUp();
      const { web, path, keyItem } = arranged;
      await web.status('POST', `${path}/${keyItem}/holder`, { as: amiri, body: { characterId: kyra } });
      await web.status('POST', path, { as: amiri, body: { ...caliburn, name: 'Aegis' } });

      return arranged;
    }

    /** Ezren reads the key items narrowed by `filters`. */
    async function heldAndFiltered(filters: ReadonlyArray<unknown>): Promise<Response> {
      const { web, path } = await heldByKyra();

      return filtered(web, path, filters);
    }

    test.each([
      ['held by Kyra', [{ property: 'holder', operator: 'is', values: [kyra] }], ['Caliburn']],
      ['held by anyone but Kyra', [{ property: 'holder', operator: 'isNot', values: [kyra] }], ['Aegis']],
      ['held by Kyra or Mordred', [{ property: 'holder', operator: 'isAnyOf', values: [kyra, mordred] }], ['Caliburn']],
      ['in the party stash', [{ property: 'holder', operator: 'isEmpty', values: [] }], ['Aegis']],
      ['no filters', [], ['Caliburn', 'Aegis']],
    ])('keeps what is %s', async (_name, filters, names) => {
      const response = await heldAndFiltered(filters);
      const seen = KeyItems.parse(await response.json());

      // The list has no order the filters change, so which items it keeps is what is compared.
      expect(seen.keyItems.map((each) => each.name).toSorted()).toStrictEqual(names.toSorted());
    });

    test.each([
      ['an unknown property', [{ property: 'name', operator: 'is', values: ['x'] }]],
      ['an operator the holder lacks', [{ property: 'holder', operator: 'contains', values: ['x'] }]],
      ['a holder that is not an id', [{ property: 'holder', operator: 'is', values: ['kyra'] }]],
      ['is empty with a value', [{ property: 'holder', operator: 'isEmpty', values: [kyra] }]],
    ])('refuses %s with a 422', async (_name, filters) => {
      const response = await heldAndFiltered(filters);

      expect(response.status).toBe(422);
    });
  });
});
