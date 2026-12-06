import { describe, expect, test } from 'bun:test';

import { newId, UserId } from '@pioneer/shared/kernel';
import { Elysia } from 'elysia';

import type { RequestExchange } from '../request-authenticator';
import { FakeAuthenticator } from './fake-authenticator';
import { jsonRequest, routeClient } from './route-request';

const ada = UserId.parse(newId());
const authenticator = new FakeAuthenticator();

/** The exchange the authenticator reads: the request, with nowhere to put response headers. */
function exchangeOf(request: Request): RequestExchange {
  return { request, responseHeaders: {} };
}

const api = new Elysia().post('/echo', async ({ request }) => {
  const user = await authenticator.actingUser(exchangeOf(request)).catch(() => 'nobody');

  return { user, body: await request.json() };
});

const web = routeClient(api);

describe('route request helpers', () => {
  test('a request carries the method, path, JSON content type and serialised body', async () => {
    const request = jsonRequest('POST', '/echo', { body: { count: 1 } });

    expect(request.method).toBe('POST');
    expect(new URL(request.url).pathname).toBe('/echo');
    expect(request.headers.get('content-type')).toBe('application/json');
    expect(await request.json()).toStrictEqual({ count: 1 });
  });

  test('a request without a body has none, and without a user is anonymous', async () => {
    const request = jsonRequest('GET', '/echo');

    expect(request.body).toBeNull();
    expect(await authenticator.actingUser(exchangeOf(request)).catch(() => 'nobody')).toBe('nobody');
  });

  test('the acting user and body reach the route', async () => {
    const result = await web.json('POST', '/echo', { as: ada, body: { count: 2 } });

    expect(result).toStrictEqual({ status: 200, body: { user: ada, body: { count: 2 } } });
  });

  test('send resolves the response and status only its status code', async () => {
    const response = await web.send('POST', '/echo', { body: {} });

    expect(response.status).toBe(200);
    expect(await web.status('GET', '/echo')).toBe(404);
  });
});
