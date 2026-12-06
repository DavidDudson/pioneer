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

function withAmiri(init: RouteRequestInit = {}): RouteRequestInit {
  return 'as' in init ? init : { ...init, as: amiri };
}

/** A client that acts as Amiri unless a request names who sends it, even nobody. */
function actingAsAmiri(web: RouteClient): RouteClient {
  return {
    send: async (method, path, init) => web.send(method, path, withAmiri(init)),
    status: async (method, path, init) => web.status(method, path, withAmiri(init)),
    json: async (method, path, init) => web.json(method, path, withAmiri(init)),
  };
}

function app(): RouteClient {
  const clock = fixedClock('2026-10-10T10:00:00Z');
  const campaigns = new InMemoryCampaignRepository();
  const inviteRepository = new InMemoryCampaignInviteRepository();
  const directory = new InMemoryMemberDirectory();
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

  return actingAsAmiri(routeClient(api));
}

/** The part of a campaign response these tests read. */
interface CampaignJson {
  readonly id: string;
  readonly name: string;
  readonly gmId: string;
  readonly members: ReadonlyArray<{ readonly userId: string; readonly role: string; readonly joinedAt: string }>;
}

/** The part of a page of the list these tests read. */
interface CampaignPageJson {
  readonly items: ReadonlyArray<CampaignJson>;
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}

function campaignOf({ body }: RouteJson): CampaignJson {
  // SAFETY: this route answers with `CampaignJson` JSON, the shape the route's response schema describes.
  return body as CampaignJson;
}

function pageOf({ body }: RouteJson): CampaignPageJson {
  // SAFETY: this route answers with a page of `CampaignJson` JSON, the shape the route's response schema describes.
  return body as CampaignPageJson;
}

function listOf({ body }: RouteJson): ReadonlyArray<CampaignJson> {
  // SAFETY: this route answers with an array of `CampaignJson` JSON, the shape the route's response schema describes.
  return body as Array<CampaignJson>;
}

function problemOf({ body }: RouteJson): Problem {
  // SAFETY: the API's error handler answers failures with an RFC 9457 `Problem` body.
  return body as Problem;
}

async function create(web: RouteClient, as: UserId, name: string): Promise<CampaignJson> {
  return campaignOf(await web.json('POST', '/campaigns', { as, body: { name } }));
}

/** The list's path with a name condition on it, as a client writes it. */
function named(name: string): string {
  return filtered(JSON.stringify([{ property: 'name', operator: 'contains', values: [name] }]));
}

function filtered(filters: string): string {
  return `/campaigns?filters=${encodeURIComponent(filters)}`;
}

const SIGNED_OUT: RouteRequestInit = { as: undefined };

describe('campaign routes', () => {
  test('create, then get and list it', async () => {
    const web = app();
    const created = await web.json('POST', '/campaigns', { body: { name: 'Abomination Vaults' } });
    expect(created.status).toBe(200);
    const campaign = campaignOf(created);
    expect(campaign.gmId).toBe(amiri);
    expect(campaign.members).toStrictEqual([
      expect.objectContaining({ userId: amiri, role: 'gm', joinedAt: '2026-10-10T10:00:00.000Z' }),
    ]);

    const got = campaignOf(await web.json('GET', `/campaigns/${campaign.id}`));
    expect(got.name).toBe('Abomination Vaults');
    const listed = pageOf(await web.json('GET', '/campaigns'));
    expect(listed.items.map(({ id }) => id)).toStrictEqual([campaign.id]);
  });

  test('a blank name is 422', async () => {
    const response = await app().json('POST', '/campaigns', { body: { name: '  ' } });
    expect(response.status).toBe(422);
    const problem = problemOf(response);
    expect(problem.message).toStrictEqual({ key: 'problem.validation' });
    expect(problem.issues).toContainEqual({
      path: ['name'],
      message: { key: 'validation.tooSmall', params: { origin: 'string', minimum: 1 } },
    });
  });

  test.each([
    ['a malformed id', '/campaigns/not-a-uuid'],
    ['a query parameter the list does not take', '/campaigns?sort=name'],
    ['page 0', '/campaigns?page=0'],
    [
      'a property the list does not have',
      filtered(JSON.stringify([{ property: 'started', operator: 'is', values: ['x'] }])),
    ],
    [
      'an operator the property does not take',
      filtered(JSON.stringify([{ property: 'members', operator: 'contains', values: ['2'] }])),
    ],
    ['filters that are not JSON', filtered('members')],
  ])('%s is 422', async (_label, path) => {
    expect(await app().status('GET', path)).toBe(422);
  });
});

/** A request sent with nobody signed in. */
interface Unsigned {
  readonly method: string;
  readonly path: string;
  readonly body?: RouteRequestInit['body'];
}

describe('campaign routes without a signed-in user', () => {
  const web = app();
  const id = newId();

  const cases: ReadonlyArray<readonly [string, Unsigned]> = [
    ['list', { method: 'GET', path: '/campaigns' }],
    ['get', { method: 'GET', path: `/campaigns/${id}` }],
    ['create', { method: 'POST', path: '/campaigns', body: { name: 'Kingmaker' } }],
    ['roster', { method: 'GET', path: `/campaigns/${id}/members` }],
    ['remove member', { method: 'DELETE', path: `/campaigns/${id}/members/${newId()}` }],
    ['transfer GM', { method: 'POST', path: `/campaigns/${id}/gm`, body: { memberId: newId() } }],
    ['leave', { method: 'POST', path: `/campaigns/${id}/leave` }],
    ['party', { method: 'GET', path: `/campaigns/${id}/party` }],
    ['attach character', { method: 'POST', path: `/campaigns/${id}/characters`, body: { characterId: newId() } }],
    ['detach character', { method: 'DELETE', path: `/campaigns/${id}/characters/${newId()}` }],
    ['invites', { method: 'GET', path: `/campaigns/${id}/invites` }],
    ['create invite', { method: 'POST', path: `/campaigns/${id}/invites` }],
    ['revoke invite', { method: 'DELETE', path: `/campaigns/${id}/invites/${newId()}` }],
    ['join', { method: 'POST', path: '/campaigns/join', body: { token: 'A'.repeat(43) } }],
    ['archive', { method: 'POST', path: `/campaigns/${id}/archive` }],
    ['archived list', { method: 'GET', path: '/campaigns/archived' }],
    // Authentication comes before decoding: bad input never turns a 401 into a 422.
    ['get with a malformed id', { method: 'GET', path: '/campaigns/not-a-uuid' }],
    ['create with an empty body', { method: 'POST', path: '/campaigns', body: {} }],
  ];

  test.each(cases)('%s is a 401 problem', async (_name, { method, path, body }) => {
    const response = await web.send(method, path, { ...SIGNED_OUT, body });
    expect(response.status).toBe(401);
    expect(response.headers.get('content-type')).toContain('application/problem+json');
    const problem = problemOf({ status: response.status, body: await response.json() });
    expect(problem.type).toBe('unauthorized');
    expect(problem.message).toStrictEqual({ key: 'problem.unauthorized' });
  });
});

describe('campaign routes across users', () => {
  test('a campaign the user is not in is a 404 and absent from their list', async () => {
    const web = app();
    const theirs = await create(web, ezren, 'Kingmaker');
    const mine = await create(web, amiri, 'Abomination Vaults');

    const got = await web.json('GET', `/campaigns/${theirs.id}`);
    expect(got.status).toBe(404);
    expect(problemOf(got).message).toStrictEqual({ key: 'problem.notFound' });
    expect(await web.status('GET', `/campaigns/${newId()}`)).toBe(404);

    const listed = pageOf(await web.json('GET', '/campaigns'));
    expect(listed.items.map(({ id }) => id)).toStrictEqual([mine.id]);
  });
});

describe('the campaign list', () => {
  test('narrows by a filter and says how many match', async () => {
    const web = app();
    await create(web, amiri, 'Abomination Vaults');
    await create(web, amiri, 'Kingmaker');

    const page = pageOf(await web.json('GET', named('king')));
    expect(page.items.map(({ name }) => name)).toStrictEqual(['Kingmaker']);
    expect(page).toMatchObject({ total: 1, page: 1 });
  });

  test('asks for a page, counted from 1', async () => {
    const web = app();
    await create(web, amiri, 'Kingmaker');

    expect(pageOf(await web.json('GET', '/campaigns?page=2'))).toMatchObject({ items: [], total: 1, page: 2 });
  });
});

describe('archived campaign routes (ADR-0062)', () => {
  test('archive hides the campaign, restore brings it back', async () => {
    const web = app();
    const { id } = await create(web, amiri, 'Abomination Vaults');
    expect(await web.status('POST', `/campaigns/${id}/archive`)).toBe(200);
    expect(await web.status('GET', `/campaigns/${id}`)).toBe(404);
    expect(await web.status('GET', `/campaigns/${id}/party`)).toBe(404);
    expect(pageOf(await web.json('GET', '/campaigns')).items).toStrictEqual([]);
    const archived = listOf(await web.json('GET', '/campaigns/archived'));
    expect(archived.map((campaign) => campaign.id)).toStrictEqual([id]);

    expect(await web.status('POST', `/campaigns/${id}/restore`)).toBe(200);
    expect(await web.status('GET', `/campaigns/${id}`)).toBe(200);
    expect(listOf(await web.json('GET', '/campaigns/archived'))).toStrictEqual([]);
  });

  test('an archived campaign takes no invites', async () => {
    const web = app();
    const { id } = await create(web, amiri, 'Abomination Vaults');
    await web.send('POST', `/campaigns/${id}/archive`);

    expect(await web.status('POST', `/campaigns/${id}/invites`)).toBe(404);
  });

  test('a stranger cannot archive it and sees no archived campaigns', async () => {
    const web = app();
    const { id } = await create(web, amiri, 'Abomination Vaults');

    expect(await web.status('POST', `/campaigns/${id}/archive`, { as: ezren })).toBe(404);
    expect(listOf(await web.json('GET', '/campaigns/archived', { as: ezren }))).toStrictEqual([]);
  });
});
