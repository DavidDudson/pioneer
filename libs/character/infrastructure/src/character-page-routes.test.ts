import { describe, expect, test } from 'bun:test';

import { CharacterService, InMemoryCharacterRepository } from '@pioneer/character/application';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { characterRoutes } from './character-routes';

const amiri = UserId.parse(newId());
const kyra = UserId.parse(newId());

/** The part of a page of the list these tests read. */
interface PageBody {
  readonly items: ReadonlyArray<{ readonly name: string }>;
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}

interface FacetBody {
  readonly items: ReadonlyArray<{ readonly value: string; readonly count: number }>;
  readonly total: number;
  readonly page: number;
}

function app(): RouteClient {
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const service = new CharacterService(new InMemoryCharacterRepository(), content, fixedClock('2026-10-07T10:00:00Z'));

  const api = new Elysia().use(problemHandler).use(characterRoutes(service, new FakeAuthenticator()));

  return routeClient(api);
}

/** GET `path` as Amiri, or as `as`, and read the body as `TBody`, the shape its route's contract gives. */
async function read<TBody>(web: RouteClient, path: string, as: UserId = amiri): Promise<TBody> {
  const response = await web.send('GET', path, { as });

  // SAFETY: Response.json() is typed any; the caller names the body type its route returns.
  return (await response.json()) as TBody;
}

async function create(web: RouteClient, name: string): Promise<void> {
  await web.send('POST', '/characters', { as: amiri, body: { name, ancestry: humanAncestryId } });
}

/** The list's path with one condition on it, as a client writes it. */
function withFilter(property: string, operator: string, values: ReadonlyArray<string>): string {
  const filters = JSON.stringify([{ property, operator, values }]);

  return `/characters?filters=${encodeURIComponent(filters)}`;
}

/** The facet counts' path for `property`, narrowed by one condition on `filtered`. */
function facetPath(filtered: string, operator: string, value: string): string {
  const filters = JSON.stringify([{ property: filtered, operator, values: [value] }]);

  return `/characters/facets?property=level&filters=${encodeURIComponent(filters)}`;
}

describe('the character list page', () => {
  test('a page comes back with its total, and the name filter narrows it', async () => {
    const web = app();
    await create(web, 'Amiri');
    await create(web, 'Kyra');
    const everyone = await read<PageBody>(web, '/characters');
    expect(everyone).toMatchObject({ total: 2, page: 1, pageSize: 24 });
    const named = await read<PageBody>(web, withFilter('name', 'contains', ['kyr']));
    expect(named.items.map((character) => character.name)).toStrictEqual(['Kyra']);
    expect(named.total).toBe(1);
  });

  test('a level range that nobody is in is an empty page', async () => {
    const web = app();
    await create(web, 'Amiri');
    const page = await read<PageBody>(web, withFilter('level', 'gte', ['2']));
    expect(page).toMatchObject({ items: [], total: 0 });
  });

  test.each([
    ['a page below the first', '/characters?page=0'],
    ['a page that is not a number', '/characters?page=next'],
    ['gt on a text property', withFilter('name', 'gt', ['a'])],
    ['a level that is not a number', withFilter('level', 'is', ['high'])],
    ['a property the list lacks', withFilter('owner', 'is', ['someone'])],
    ['filters that are not JSON', '/characters?filters=level'],
    ['a filter that is not one', '/characters?owner=someone'],
    ['a text property of the facets', '/characters/facets?property=name'],
    ['no property of the facets', '/characters/facets'],
    ['a facets page below the first', '/characters/facets?property=level&page=0'],
  ])('%s is a 422', async (_name, path) => {
    expect(await app().status('GET', path, { as: amiri })).toBe(422);
  });
});

describe('the character facets', () => {
  test('counts the values of a property, most common first', async () => {
    const web = app();
    await create(web, 'Amiri');
    await create(web, 'Kyra');

    const body = await read<FacetBody>(web, '/characters/facets?property=level');
    expect(body).toMatchObject({ items: [{ value: '1', count: 2 }], total: 1, page: 1 });
  });

  test('counts leave out the property’s own conditions', async () => {
    const web = app();
    await create(web, 'Amiri');
    const body = await read<FacetBody>(web, facetPath('level', 'gte', '5'));
    expect(body.items).toStrictEqual([{ value: '1', count: 1 }]);
  });

  test('another property’s conditions narrow the counts', async () => {
    const web = app();
    await create(web, 'Amiri');
    const body = await read<FacetBody>(web, facetPath('name', 'contains', 'zzz'));
    expect(body).toMatchObject({ items: [], total: 0 });
  });

  test('counts cover only the caller’s own characters', async () => {
    const web = app();
    await create(web, 'Amiri');

    const body = await read<FacetBody>(web, '/characters/facets?property=level', kyra);

    expect(body.items).toStrictEqual([]);
  });
});
