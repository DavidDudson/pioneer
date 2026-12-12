import { HttpTestingController } from '@angular/common/http/testing';
import type { TestRequest } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CharacterCount, CharacterPage, PageNumber, PageSize } from '@pioneer/character/domain';
import { CharacterBuilder } from '@pioneer/character/domain/testing';
import {
  PREBUILD_TIMEOUT,
  prebuildServerStateTesting,
  provideServerStateTesting,
} from '@pioneer/character/feature/testing';
import { frontierMessages } from '@pioneer/frontier';
import { AncestryId } from '@pioneer/rules/sdk';
import { provideI18n } from '@pioneer/shared/web';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as z from 'zod';

import { characterRoutes } from '../../character.routes';

function present<TValue>(value: TValue | null | undefined): TValue {
  if (value === null || value === undefined) {
    throw new Error('Expected element to be rendered');
  }

  return value;
}

const PAGE_SIZE = PageSize.parse(24);

type CharacterPageWire = z.input<typeof CharacterPage>;

/** The wire form of a page of `names` characters out of `total`, as the API answers. */
function pageOf(names: ReadonlyArray<string>, total: number, page = 1): CharacterPageWire {
  const items = names.map((name) => new CharacterBuilder().named(name).build());

  return z.encode(CharacterPage, {
    items,
    total: CharacterCount.parse(total),
    page: PageNumber.parse(page),
    pageSize: PAGE_SIZE,
  });
}

/** A page of values with none counted: what the class and ancestry facets answer on an empty list. */
const NO_VALUES = { items: [], total: 0, page: 1, pageSize: 50 };

function configure(): HttpTestingController {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'characters', children: characterRoutes }], withComponentInputBinding()),
      ...provideServerStateTesting(),
      provideI18n({ en: async () => frontierMessages }),
    ],
  });

  return TestBed.inject(HttpTestingController);
}

const isList = (url: string): boolean => url.startsWith('/api/characters?');
const isFacets = (url: string): boolean => url.startsWith('/api/characters/facets');

/** Answers the list with `answer` and every facet request with no values. */
function answer(http: HttpTestingController, list: CharacterPageWire): TestRequest {
  const request = http.expectOne((each) => isList(each.urlWithParams));

  request.flush(list);

  for (const facet of http.match((each) => isFacets(each.url))) {
    facet.flush(NO_VALUES);
  }

  return request;
}

async function open(address = '/characters', list: CharacterPageWire = pageOf([], 0)): Promise<HTMLElement> {
  const http = configure();
  const harness = await RouterTestingHarness.create(address);
  answer(http, list);
  await harness.fixture.whenStable();
  const root = present(harness.routeNativeElement);
  // The query answers after the flush: wait for the loading skeletons to give way to the page.
  await vi.waitFor(() => {
    harness.detectChanges();
    expect(root.querySelector('fr-skeleton')).toBeNull();
  });

  return root;
}

/** The list request made on opening `address`, answered with an empty page. */
async function requestFor(address: string): Promise<URL> {
  const http = configure();
  await RouterTestingHarness.create(address);
  const request = answer(http, pageOf([], 0));

  return new URL(request.request.urlWithParams, 'http://localhost');
}

describe('CharacterListPage', () => {
  // Loads and bundles the packs once, outside every test's timeout.
  beforeAll(async () => {
    await prebuildServerStateTesting();
  }, PREBUILD_TIMEOUT);

  it('starts with a Create character button that opens the creation choices', async () => {
    const root = await open();
    const first = present(root.querySelector('fr-page-body a'));
    expect(first.textContent).toContain('Create character');
    expect(first.getAttribute('href')).toBe('/characters/new');
  });

  it('keeps no inline create form, import or generate links', async () => {
    const root = await open();
    expect(root.querySelector('form')).toBeNull();
    const hrefs = [...root.querySelectorAll('a')].map((anchor) => anchor.getAttribute('href'));
    expect(hrefs).toStrictEqual(['/characters/new']);
  });

  it('lists the characters on the page with how many there are', async () => {
    const root = await open('/characters', pageOf(['Amiri', 'Kyra'], 50));
    expect(root.textContent).toContain('Amiri');
    expect(root.textContent).toContain('Kyra');
    expect(root.textContent).toContain('50 characters');
  });

  it('shows the characters in a table headed by the character properties', async () => {
    const root = await open('/characters', pageOf(['Amiri', 'Kyra'], 2));
    const headers = [...root.querySelectorAll('fr-table thead th')].map((header) => header.textContent.trim());
    expect(headers).toStrictEqual(expect.arrayContaining(['Name', 'Ancestry', 'Class', 'Level', 'Updated']));
    const names = [...root.querySelectorAll('fr-table tbody tr a')].map((link) => link.textContent.trim());
    expect(names).toStrictEqual(['Amiri', 'Kyra']);
  });

  it('lists a character whose ancestry no loaded content has, with its name and no error', async () => {
    const stranger = new CharacterBuilder()
      .named('Stranger')
      .withAncestry(AncestryId.parse('0b7c4f5e-8d1a-5c2b-9e3f-4a6b7c8d9e0f'))
      .build();

    const list = z.encode(CharacterPage, {
      items: [stranger],
      total: CharacterCount.parse(1),
      page: PageNumber.parse(1),
      pageSize: PAGE_SIZE,
    });

    const root = await open('/characters', list);

    const row = present(root.querySelector('fr-table tbody tr'));
    expect(row.textContent).toContain('Stranger');
    expect(row.textContent).toContain('Ancestry not loaded');
    expect(row.textContent).not.toContain('0b7c4f5e');
    expect(root.querySelector('[role="alert"]')).toBeNull();
  });

  it('asks the server for the order its address holds', async () => {
    const url = await requestFor('/characters?s=-l');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({ sort: 'level', direction: 'desc' });
  });

  it('loads the next page in place while the server has more', async () => {
    const root = await open('/characters', pageOf(['Amiri', 'Kyra'], 50));
    expect(root.textContent).toContain('Load more');
    expect(root.textContent).not.toContain('Previous page');
  });

  it('asks for the first page, newest first, with no filters', async () => {
    const url = await requestFor('/characters');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({ page: '1' });
    expect(url.searchParams.get('filters')).toBe('[]');
  });

  it('opens the chips and the name search its address holds', async () => {
    const url = await requestFor('/characters?f=level:3..9&q=kyr');

    const expected = [
      { property: 'level', operator: 'between', values: ['3', '9'] },
      { property: 'name', operator: 'contains', values: ['kyr'] },
    ];

    expect(url.searchParams.get('filters')).toBe(JSON.stringify(expected));
  });

  it('ignores a chip its address holds for a field the list does not have', async () => {
    const url = await requestFor('/characters?f=traits:fire');
    expect(url.searchParams.get('filters')).toBe('[]');
  });

  it('offers to clear the filters when none match', async () => {
    const root = await open('/characters?f=level:19', pageOf([], 0));
    expect(root.textContent).toContain('No characters match these filters.');
    expect(root.textContent).toContain('Clear filters');
  });

  it('shows no filter to clear on an empty, unfiltered list', async () => {
    const root = await open();
    expect(root.textContent).toContain('No characters yet.');
    expect(root.textContent).not.toContain('Clear filters');
  });
});
