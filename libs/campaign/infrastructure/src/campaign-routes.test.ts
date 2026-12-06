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
import { actingAs, FakeAuthenticator } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import type { AnyElysia } from 'elysia';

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

function app(): AnyElysia {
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

  return new Elysia().use(problemHandler).use(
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
}

/** No signed-in user. */
const anonymous = Symbol('anonymous');

interface RequestOptions {
  /** The acting user; `anonymous` sends none. */
  readonly as?: UserId | typeof anonymous;
  readonly body?: unknown;
}

function request(method: string, path: string, { as = amiri, body }: RequestOptions = {}): Request {
  const headers = { 'content-type': 'application/json' };

  if (as !== anonymous) {
    Object.assign(headers, actingAs(as));
  }

  const init: RequestInit = { method, headers };

  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  return new Request(`http://localhost${path}`, init);
}

/** The part of a campaign response these tests read. */
interface CampaignJson {
  readonly id: string;
  readonly name: string;
  readonly gmId: string;
  readonly members: ReadonlyArray<{ readonly userId: string; readonly role: string; readonly joinedAt: string }>;
}

async function create(api: AnyElysia, as: UserId, name: string): Promise<CampaignJson> {
  const response = await api.handle(request('POST', '/campaigns', { as, body: { name } }));

  // SAFETY: this route answers with `CampaignJson` JSON, the shape the route's response schema describes.
  return (await response.json()) as CampaignJson;
}

describe('campaign routes', () => {
  test('create, then get and list it', async () => {
    const api = app();
    const created = await api.handle(request('POST', '/campaigns', { body: { name: 'Abomination Vaults' } }));
    expect(created.status).toBe(200);
    // SAFETY: this route answers with `CampaignJson` JSON, the shape the route's response schema describes.
    const campaign = (await created.json()) as CampaignJson;
    expect(campaign.gmId).toBe(amiri);
    expect(campaign.members).toStrictEqual([
      expect.objectContaining({ userId: amiri, role: 'gm', joinedAt: '2026-10-10T10:00:00.000Z' }),
    ]);

    const got = await api.handle(request('GET', `/campaigns/${campaign.id}`));
    // SAFETY: this route answers with `CampaignJson` JSON, the shape the route's response schema describes.
    expect(((await got.json()) as CampaignJson).name).toBe('Abomination Vaults');
    const listed = await api.handle(request('GET', '/campaigns'));
    // SAFETY: this route answers with a page of `CampaignJson` JSON, the shape the route's response schema describes.
    expect(((await listed.json()) as CampaignPageJson).items.map(({ id }) => id)).toStrictEqual([campaign.id]);
  });

  test('a blank name is 422', async () => {
    const response = await app().handle(request('POST', '/campaigns', { body: { name: '  ' } }));
    expect(response.status).toBe(422);
    // SAFETY: the API's error handler answers failures with an RFC 9457 `Problem` body, and the status asserted above is such a failure.
    const problem = (await response.json()) as Problem;
    expect(problem.message).toStrictEqual({ key: 'problem.validation' });
    expect(problem.issues).toContainEqual({
      path: ['name'],
      message: { key: 'validation.tooSmall', params: { origin: 'string', minimum: 1 } },
    });
  });

  test('a malformed id is 422', async () => {
    const response = await app().handle(request('GET', '/campaigns/not-a-uuid'));
    expect(response.status).toBe(422);
  });

  test('the list takes no query parameter but filters and page', async () => {
    const response = await app().handle(request('GET', '/campaigns?sort=name'));
    expect(response.status).toBe(422);
  });
});

describe('campaign routes without a signed-in user', () => {
  const api = app();
  const id = newId();

  const cases: ReadonlyArray<readonly [string, Request]> = [
    ['list', request('GET', '/campaigns', { as: anonymous })],
    ['get', request('GET', `/campaigns/${id}`, { as: anonymous })],
    ['create', request('POST', '/campaigns', { as: anonymous, body: { name: 'Kingmaker' } })],
    ['roster', request('GET', `/campaigns/${id}/members`, { as: anonymous })],
    ['remove member', request('DELETE', `/campaigns/${id}/members/${newId()}`, { as: anonymous })],
    ['transfer GM', request('POST', `/campaigns/${id}/gm`, { as: anonymous, body: { memberId: newId() } })],
    ['leave', request('POST', `/campaigns/${id}/leave`, { as: anonymous })],
    ['party', request('GET', `/campaigns/${id}/party`, { as: anonymous })],
    [
      'attach character',
      request('POST', `/campaigns/${id}/characters`, { as: anonymous, body: { characterId: newId() } }),
    ],
    ['detach character', request('DELETE', `/campaigns/${id}/characters/${newId()}`, { as: anonymous })],
    ['invites', request('GET', `/campaigns/${id}/invites`, { as: anonymous })],
    ['create invite', request('POST', `/campaigns/${id}/invites`, { as: anonymous })],
    ['revoke invite', request('DELETE', `/campaigns/${id}/invites/${newId()}`, { as: anonymous })],
    ['join', request('POST', '/campaigns/join', { as: anonymous, body: { token: 'A'.repeat(43) } })],
    // Authentication comes before decoding: bad input never turns a 401 into a 422.
    ['get with a malformed id', request('GET', '/campaigns/not-a-uuid', { as: anonymous })],
    ['create with an empty body', request('POST', '/campaigns', { as: anonymous, body: {} })],
  ];

  test.each(cases)('%s is a 401 problem', async (_name, unsigned) => {
    const response = await api.handle(unsigned);
    expect(response.status).toBe(401);
    expect(response.headers.get('content-type')).toContain('application/problem+json');
    // SAFETY: the API's error handler answers failures with an RFC 9457 `Problem` body, and the status asserted above is such a failure.
    const problem = (await response.json()) as Problem;
    expect(problem.type).toBe('unauthorized');
    expect(problem.message).toStrictEqual({ key: 'problem.unauthorized' });
  });
});

describe('campaign routes across users', () => {
  test('a campaign the user is not in is a 404 and absent from their list', async () => {
    const api = app();
    const theirs = await create(api, ezren, 'Kingmaker');
    const mine = await create(api, amiri, 'Abomination Vaults');

    const got = await api.handle(request('GET', `/campaigns/${theirs.id}`));
    expect(got.status).toBe(404);
    // SAFETY: the API's error handler answers failures with an RFC 9457 `Problem` body, and the status asserted above is such a failure.
    expect(((await got.json()) as Problem).message).toStrictEqual({ key: 'problem.notFound' });

    const missing = await api.handle(request('GET', `/campaigns/${newId()}`));
    expect(missing.status).toBe(404);

    const listed = await api.handle(request('GET', '/campaigns'));
    // SAFETY: this route answers with a page of `CampaignJson` JSON, the shape the route's response schema describes.
    expect(((await listed.json()) as CampaignPageJson).items.map(({ id }) => id)).toStrictEqual([mine.id]);
  });
});

async function status(api: AnyElysia, sent: Request): Promise<number> {
  const response = await api.handle(sent);

  return response.status;
}

/** The part of a page of the list these tests read. */
interface CampaignPageJson {
  readonly items: ReadonlyArray<CampaignJson>;
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}

async function pageFrom(api: AnyElysia, path: string, as: UserId = amiri): Promise<CampaignPageJson> {
  const response = await api.handle(request('GET', path, { as }));

  // SAFETY: this route answers with a page of `CampaignJson` JSON, the shape the route's response schema describes.
  return (await response.json()) as CampaignPageJson;
}

async function listFrom(api: AnyElysia, path: string, as: UserId = amiri): Promise<ReadonlyArray<CampaignJson>> {
  const response = await api.handle(request('GET', path, { as }));

  // SAFETY: this route answers with an array of `CampaignJson` JSON, the shape the route's response schema describes.
  return (await response.json()) as Array<CampaignJson>;
}

/** The list's path with a name condition on it, as a client writes it. */
function named(name: string): string {
  const filters = JSON.stringify([{ property: 'name', operator: 'contains', values: [name] }]);

  return `/campaigns?filters=${encodeURIComponent(filters)}`;
}

describe('the campaign list', () => {
  test('narrows by a filter and says how many match', async () => {
    const api = app();
    await create(api, amiri, 'Abomination Vaults');
    await create(api, amiri, 'Kingmaker');

    const page = await pageFrom(api, named('king'));
    expect(page.items.map(({ name }) => name)).toStrictEqual(['Kingmaker']);
    expect(page).toMatchObject({ total: 1, page: 1 });
  });

  test('asks for a page, counted from 1', async () => {
    const api = app();
    await create(api, amiri, 'Kingmaker');

    expect(await pageFrom(api, '/campaigns?page=2')).toMatchObject({ items: [], total: 1, page: 2 });
    expect(await status(api, request('GET', '/campaigns?page=0'))).toBe(422);
  });

  test.each([
    ['a property the list does not have', JSON.stringify([{ property: 'started', operator: 'is', values: ['x'] }])],
    [
      'an operator the property does not take',
      JSON.stringify([{ property: 'members', operator: 'contains', values: ['2'] }]),
    ],
    ['filters that are not JSON', 'members'],
  ])('rejects %s', async (_label, filters) => {
    const sent = request('GET', `/campaigns?filters=${encodeURIComponent(filters)}`);

    expect(await status(app(), sent)).toBe(422);
  });
});

describe('archived campaign routes (ADR-0062)', () => {
  test('archive hides the campaign, restore brings it back', async () => {
    const api = app();
    const { id } = await create(api, amiri, 'Abomination Vaults');
    expect(await status(api, request('POST', `/campaigns/${id}/archive`))).toBe(200);
    expect(await status(api, request('GET', `/campaigns/${id}`))).toBe(404);
    expect(await status(api, request('GET', `/campaigns/${id}/party`))).toBe(404);
    const live = await pageFrom(api, '/campaigns');
    expect(live.items).toStrictEqual([]);
    const archived = await listFrom(api, '/campaigns/archived');
    expect(archived.map((campaign) => campaign.id)).toStrictEqual([id]);

    expect(await status(api, request('POST', `/campaigns/${id}/restore`))).toBe(200);
    expect(await status(api, request('GET', `/campaigns/${id}`))).toBe(200);
    expect(await listFrom(api, '/campaigns/archived')).toStrictEqual([]);
  });

  test('an archived campaign takes no invites', async () => {
    const api = app();
    const { id } = await create(api, amiri, 'Abomination Vaults');
    await api.handle(request('POST', `/campaigns/${id}/archive`));
    expect(await status(api, request('POST', `/campaigns/${id}/invites`))).toBe(404);
  });

  test('a stranger gets a 404 and signed out a 401', async () => {
    const api = app();
    const { id } = await create(api, amiri, 'Abomination Vaults');
    expect(await status(api, request('POST', `/campaigns/${id}/archive`, { as: ezren }))).toBe(404);
    expect(await status(api, request('POST', `/campaigns/${id}/archive`, { as: anonymous }))).toBe(401);
    expect(await status(api, request('GET', '/campaigns/archived', { as: anonymous }))).toBe(401);
    expect(await listFrom(api, '/campaigns/archived', ezren)).toStrictEqual([]);
  });
});
