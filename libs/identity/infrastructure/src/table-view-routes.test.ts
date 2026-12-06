import { describe, expect, test } from 'bun:test';

import { InMemoryTableViewRepository, TableViewService } from '@pioneer/identity/application';
import { TableViewPreferences, UserId } from '@pioneer/identity/domain';
import { fixedClock, newId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { tableViewRoutes } from './table-view-routes';

const ProblemType = z.object({ type: z.string() });

function setUp(): RouteClient {
  const views = new TableViewService(new InMemoryTableViewRepository(), fixedClock('2026-10-09T08:00:00Z'));

  const routes = tableViewRoutes(views, new FakeAuthenticator());

  return routeClient(new Elysia().use(problemHandler).use(routes));
}

function viewsPath(entity: string): string {
  return `/me/table-views/${entity}`;
}

function amiri(): UserId {
  return UserId.parse(newId());
}

/** What a read of `entity` by `as` answers with. */
async function stored(web: RouteClient, entity: string, as: UserId): Promise<TableViewPreferences> {
  const { body } = await web.json('GET', viewsPath(entity), { as });

  return TableViewPreferences.parse(body);
}

describe('table view routes', () => {
  test('a table nobody changed has nothing chosen', async () => {
    const read = await setUp().json('GET', viewsPath('characters'), { as: amiri() });

    expect(read).toStrictEqual({ status: 200, body: {} });
  });

  test('PUT replaces the whole preference and GET reads it back', async () => {
    const web = setUp();
    const as = amiri();
    await web.status('PUT', viewsPath('characters'), { as, body: { columns: ['name', 'level'], density: 'compact' } });

    const replaced = await web.json('PUT', viewsPath('characters'), { as, body: { columns: ['name'] } });

    expect(replaced).toStrictEqual({ status: 200, body: { columns: ['name'] } });
    expect(await stored(web, 'characters', as)).toStrictEqual(TableViewPreferences.parse({ columns: ['name'] }));
  });

  test('tables keep their own preferences', async () => {
    const web = setUp();
    const as = amiri();
    await web.status('PUT', viewsPath('characters'), { as, body: { density: 'compact' } });

    expect(await stored(web, 'campaigns', as)).toStrictEqual({});
  });

  test("one user's preferences never show for another", async () => {
    const web = setUp();
    await web.status('PUT', viewsPath('characters'), { as: amiri(), body: { density: 'compact' } });

    expect(await stored(web, 'characters', amiri())).toStrictEqual({});
  });

  test.each([
    ['by name', { savedViews: [{ name: 'Casters', columns: ['name', 'traits'], density: 'compact' }] }],
    [
      'with their sort and filters',
      {
        savedViews: [
          {
            name: 'Casters',
            columns: ['name', 'level'],
            sort: [{ column: 'level', descending: true }],
            facets: 'class:wizard',
          },
        ],
      },
    ],
  ])('saved views round-trip %s', async (_case, body) => {
    const web = setUp();
    const as = amiri();
    await web.status('PUT', viewsPath('characters'), { as, body });

    expect(await stored(web, 'characters', as)).toStrictEqual(TableViewPreferences.parse(body));
  });

  test.each([
    ['an unknown density', { density: 'tiny' }],
    ['an unknown field', { theme: 'tavern' }],
    ['a repeated column', { columns: ['name', 'name'] }],
    ['two saved views with one name', { savedViews: [{ name: 'A' }, { name: 'A' }] }],
    ['a saved view with no name', { savedViews: [{ density: 'compact' }] }],
    [
      'more columns than a table has',
      { columns: Array.from({ length: 65 }, (_item, position) => `column-${position}`) },
    ],
    [
      'more saved views than a user keeps',
      { savedViews: Array.from({ length: 21 }, (_item, position) => ({ name: `View ${position}` })) },
    ],
    [
      'a saved view that sorts one column twice',
      {
        savedViews: [
          {
            name: 'A',
            sort: [
              { column: 'name', descending: false },
              { column: 'name', descending: true },
            ],
          },
        ],
      },
    ],
    ['a saved view with filters too long to keep', { savedViews: [{ name: 'A', facets: 'x'.repeat(1001) }] }],
    ['a saved view name that is blank', { savedViews: [{ name: '   ' }] }],
  ])('PUT with %s is a 422 problem', async (_case, body) => {
    const response = await setUp().json('PUT', viewsPath('characters'), { as: amiri(), body });

    expect(response.status).toBe(422);
    expect(ProblemType.parse(response.body).type).toBe('validation');
  });

  test('an entity that is not a slug is a 422 problem', async () => {
    expect(await setUp().status('PUT', viewsPath('Not%20A%20Slug'), { as: amiri(), body: {} })).toBe(422);
  });

  test.each([
    ['GET', undefined],
    ['PUT', {}],
    ['PUT', { density: 'tiny' }],
  ])('views need a session: %s with body %j is a 401, even when the body is bad', async (method, body) => {
    expect(await setUp().status(method, viewsPath('characters'), { body })).toBe(401);
  });
});
