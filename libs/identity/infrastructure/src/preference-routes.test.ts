import { describe, expect, test } from 'bun:test';

import { InMemoryPreferencesRepository, PreferencesService } from '@pioneer/identity/application';
import { UserId } from '@pioneer/identity/domain';
import { fixedClock, newId } from '@pioneer/shared/kernel';
import type { Problem } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { actingAs, FakeAuthenticator } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import type { AnyElysia } from 'elysia';
import * as z from 'zod';

import { preferenceRoutes } from './preference-routes';

const JsonBody = z.record(z.string(), z.json());

/** A request body as JSON, before the route parses it. */
type JsonBody = z.infer<typeof JsonBody>;

function app(): AnyElysia {
  const preferences = new PreferencesService(new InMemoryPreferencesRepository(), fixedClock('2026-10-09T08:00:00Z'));

  return new Elysia().use(problemHandler).use(preferenceRoutes(preferences, new FakeAuthenticator()));
}

/** Reads the signed-in `user`'s preferences, or changes them when there is a `body`; with no user there is no session. */
async function send(api: AnyElysia, user: UserId | undefined, body?: JsonBody): Promise<Response> {
  const headers = new Headers(user === undefined ? undefined : actingAs(user));

  if (body === undefined) {
    return api.handle(new Request('http://localhost/me/preferences', { headers }));
  }

  headers.set('content-type', 'application/json');

  return api.handle(
    new Request('http://localhost/me/preferences', { method: 'PATCH', headers, body: JSON.stringify(body) }),
  );
}

async function read(api: AnyElysia, user?: UserId): Promise<Response> {
  return send(api, user);
}

async function patch(api: AnyElysia, body: JsonBody, user?: UserId): Promise<Response> {
  return send(api, user, body);
}

/** JSON null, which removing a choice would send. */
const REMOVED_CHOICE = z.record(z.string(), z.json()).parse(JSON.parse('{ "uiLocale": null }'));

describe('preference routes', () => {
  test('a new account has nothing chosen', async () => {
    const response = await read(app(), UserId.parse(newId()));
    expect(response.status).toBe(200);
    expect(await response.json()).toStrictEqual({});
  });

  test('PATCH changes only the given fields and GET reads them back', async () => {
    const api = app();
    const amiri = UserId.parse(newId());
    await patch(api, { uiLocale: 'en' }, amiri);
    const patched = await patch(api, { distanceUnit: 'metres' }, amiri);
    const chosen = { uiLocale: 'en', distanceUnit: 'metres' };
    expect(patched.status).toBe(200);
    expect(await patched.json()).toStrictEqual(chosen);
    const again = await read(api, amiri);
    expect(await again.json()).toStrictEqual(chosen);
  });

  test("one user's preferences never show for another", async () => {
    const api = app();
    await patch(api, { distanceUnit: 'metres' }, UserId.parse(newId()));
    const other = await read(api, UserId.parse(newId()));
    expect(await other.json()).toStrictEqual({});
  });

  test.each([
    ['an unknown UI locale', { uiLocale: 'xx' }],
    ['an unknown content locale', { contentLocale: 'ja' }],
    ['an unknown distance unit', { distanceUnit: 'leagues' }],
    ['an unknown field', { theme: 'tavern' }],
    // JSON null, which removing a choice would send.
    ['a removed choice', REMOVED_CHOICE],
    ['no change at all', {}],
  ])('PATCH with %s is a 422 problem', async (_case, body) => {
    const response = await patch(app(), body, UserId.parse(newId()));
    expect(response.status).toBe(422);
    // SAFETY: the API's error handler answers failures with an RFC 9457 `Problem` body, and the status asserted above is such a failure.
    const problem = (await response.json()) as Problem;
    expect(problem.type).toBe('validation');
  });

  test('preferences need a session, and a bad body without one is still a 401', async () => {
    const api = app();
    const responses = await Promise.all([read(api), patch(api, { uiLocale: 'en' }), patch(api, { uiLocale: 'xx' })]);
    expect(responses.map((response) => response.status)).toStrictEqual([401, 401, 401]);
  });
});
