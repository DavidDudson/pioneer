import { describe, expect, test } from 'bun:test';

import { newId, UserId } from '@pioneer/shared/kernel';
import { routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteRequestInit } from '@pioneer/shared/server/testing';
import type { AnyElysia } from 'elysia';

import {
  amiri,
  caliburn,
  campaign,
  ezren,
  kyra,
  longsword,
  mordred,
  offered,
  table,
} from './testing/transfer-route-fixtures';

const outsider = UserId.parse(newId());

/** The routes over a campaign run by Amiri with Ezren's Kyra and Mordred in the party. */
interface SetUp {
  readonly web: RouteClient;
  /** The campaign's handler, for the fixtures. */
  readonly handler: AnyElysia;
  /** The campaign's transfers path. */
  readonly path: string;
  /** The campaign's id. */
  readonly id: string;
}

async function setUp(): Promise<SetUp> {
  const handler = table();
  const id = await campaign(handler);

  return { web: routeClient(handler), handler, path: `/campaigns/${id}/transfers`, id };
}

/** An offer of a line, or of coins, from Kyra to Mordred, sent by Ezren. */
function offer(kind: 'coins' | 'items', content: RouteRequestInit['body']): RouteRequestInit {
  return { as: ezren, body: { from: kyra, to: mordred, [kind === 'items' ? 'item' : 'coins']: content } };
}

/** One status case: what is sent, to which path after the base path, and the status it earns. */
interface Case {
  readonly name: string;
  readonly status: number;
  readonly method: string;
  readonly suffix: string;
  readonly init: RouteRequestInit;
}

/** An answer: who gives it, whether the offer exists, and the status it earns. */
interface Answering {
  readonly name: string;
  readonly status: number;
  readonly known: boolean;
  readonly as: UserId | undefined;
}

describe('item transfer routes', () => {
  test('a player offers a line of their character to another, and it comes back pending', async () => {
    const { web, path } = await setUp();

    const response = await web.json('POST', `${path}/items`, offer('items', longsword));

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ from: kyra, to: mordred, item: longsword, status: 'pending' });
  });

  test.each<Case>([
    {
      name: 'a signed-out caller',
      status: 401,
      method: 'POST',
      suffix: '/items',
      init: { ...offer('items', longsword), as: undefined },
    },
    {
      name: 'a stranger to the campaign',
      status: 404,
      method: 'POST',
      suffix: '/items',
      init: { ...offer('items', longsword), as: outsider },
    },
    { name: 'a key item', status: 409, method: 'POST', suffix: '/items', init: offer('items', caliburn) },
    {
      name: 'a body that is not an offer',
      status: 422,
      method: 'POST',
      suffix: '/items',
      init: { as: ezren, body: { from: kyra } },
    },
  ])('offering an item as $name is a $status', async ({ status, method, suffix, init }) => {
    const { web, path } = await setUp();

    expect(await web.status(method, `${path}${suffix}`, init)).toBe(status);
  });
});

describe('pending transfer list route', () => {
  test("lists the pending offer to the giver's owner", async () => {
    const { web, handler, id, path } = await setUp();
    const transferId = await offered(handler, id);

    const response = await web.json('GET', path, { as: ezren });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject([{ id: transferId, from: kyra, to: mordred, item: longsword }]);
  });

  test('a signed-out caller gets 401', async () => {
    const { web, path } = await setUp();

    expect(await web.status('GET', path)).toBe(401);
  });
});

describe('coin transfer routes', () => {
  test('a player offers coins of their character to another, and it comes back pending', async () => {
    const { web, path } = await setUp();

    const response = await web.json('POST', `${path}/coins`, offer('coins', { gp: 4 }));

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      from: kyra,
      to: mordred,
      coins: { pp: 0, gp: 4, sp: 0, cp: 0 },
      status: 'pending',
    });
  });

  test.each<Case>([
    {
      name: 'a signed-out caller',
      status: 401,
      method: 'POST',
      suffix: '/coins',
      init: { ...offer('coins', { gp: 4 }), as: undefined },
    },
    {
      name: 'a stranger to the campaign',
      status: 404,
      method: 'POST',
      suffix: '/coins',
      init: { ...offer('coins', { gp: 4 }), as: outsider },
    },
    { name: 'a short purse', status: 409, method: 'POST', suffix: '/coins', init: offer('coins', { gp: 11 }) },
    { name: 'no coins', status: 422, method: 'POST', suffix: '/coins', init: offer('coins', {}) },
    { name: 'a negative amount', status: 422, method: 'POST', suffix: '/coins', init: offer('coins', { gp: -1 }) },
    { name: 'an unknown coin', status: 422, method: 'POST', suffix: '/coins', init: offer('coins', { gp: 1, xp: 1 }) },
  ])('offering coins as $name is a $status', async ({ status, method, suffix, init }) => {
    const { web, path } = await setUp();

    expect(await web.status(method, `${path}${suffix}`, init)).toBe(status);
  });
});

describe('answering an offer', () => {
  test("the recipient's owner accepts an offer, and a second answer is a 409", async () => {
    const { web, handler, id, path } = await setUp();
    const transfer = await offered(handler, id);
    const accept = `${path}/${transfer}/accept`;

    const accepted = await web.json('POST', accept, { as: ezren });
    const again = await web.status('POST', accept, { as: ezren });

    expect(accepted).toStrictEqual({ status: 200, body: { id: transfer, status: 'accepted' } });
    expect(again).toBe(409);
  });

  test('the recipient declines an offer', async () => {
    const { web, handler, id, path } = await setUp();
    const transfer = await offered(handler, id);

    const declined = await web.json('POST', `${path}/${transfer}/decline`, { as: ezren });

    expect(declined).toStrictEqual({ status: 200, body: { id: transfer, status: 'declined' } });
  });

  test.each<Answering>([
    { name: 'a signed-out request', status: 401, known: true, as: undefined },
    { name: 'a member who does not own the recipient', status: 404, known: true, as: amiri },
    { name: 'an unknown offer', status: 404, known: false, as: ezren },
  ])('answering as $name is a $status', async ({ status, known, as }) => {
    const { web, handler, id, path } = await setUp();
    const transfer = known ? await offered(handler, id) : newId();

    expect(await web.status('POST', `${path}/${transfer}/accept`, { as })).toBe(status);
  });
});
