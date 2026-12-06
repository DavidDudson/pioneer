import type { TestRequest } from '@angular/common/http/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { frontierMessages } from '@pioneer/frontier';
import { provideI18n } from '@pioneer/shared/web';
import { describe, expect, it, vi } from 'vitest';

import { campaignRoutes } from '../../campaign.routes';
import { campaignFilterCodec } from '../../data/campaign-filters';
import type { JsonObject } from '../../testing/json-fixture';
import { provideServerStateTesting } from '../../testing/provide-server-state-testing';

const id = '6b1f0c2e-8d4a-4e7b-9c3f-1a2b3c4d5e6f';
const gmId = '8f6d2c1a-0b3e-4f5a-9c7d-1e2f3a4b5c6d';

function present<TValue>(value: TValue | null | undefined): TValue {
  if (value === null || value === undefined) {
    throw new Error('Expected element to be rendered');
  }

  return value;
}

function campaignJson(name: string, memberCount: number): JsonObject {
  const members = Array.from({ length: memberCount }, (_unused, index) => ({
    id: `0d9f7c1e-3b7a-4c55-9d1f-2a8f2b9c6e1${index}`,
    userId: index === 0 ? gmId : `1d9f7c1e-3b7a-4c55-9d1f-2a8f2b9c6e1${index}`,
    role: index === 0 ? 'gm' : 'player',
    joinedAt: '2026-10-10T10:00:00.000Z',
  }));

  return { id, version: 1, name, gmId, members, createdAt: '2026-10-10T10:00:00.000Z' };
}

/** The path of a request, without its query string. */
function pathOf(request: { readonly urlWithParams: string }): string {
  return new URL(request.urlWithParams, 'http://localhost').pathname;
}

/** A page of the list, as the API answers one. */
function pageJson(items: ReadonlyArray<JsonObject>, total = items.length, page = 1): JsonObject {
  return { items: [...items], total, page, pageSize: 24 };
}

function isListRequest(request: { readonly method: string; readonly urlWithParams: string }): boolean {
  return request.method === 'GET' && pathOf(request) === '/api/campaigns';
}

function listRequest(http: HttpTestingController): TestRequest {
  return http.expectOne(isListRequest);
}

/** What the request asked for in its query string. */
function askedFor(request: TestRequest): URLSearchParams {
  return new URL(request.request.urlWithParams, 'http://localhost').searchParams;
}

async function open(url = '/campaigns'): Promise<RouterTestingHarness> {
  TestBed.configureTestingModule({
    providers: [
      // Mounted below a parent path like the app does, so absolute navigation would miss.
      provideRouter([{ path: 'campaigns', children: campaignRoutes }], withComponentInputBinding()),
      ...provideServerStateTesting(),
      provideI18n({ en: async () => frontierMessages }),
    ],
  });

  return RouterTestingHarness.create(url);
}

describe('CampaignListPage', () => {
  it('lists the user’s campaigns as a table with their member counts', async () => {
    const harness = await open();
    TestBed.inject(HttpTestingController)
      .expectOne((request) => pathOf(request) === '/api/campaigns')
      .flush(pageJson([campaignJson('Abomination Vaults', 3)]));
    await harness.fixture.whenStable();

    await vi.waitFor(() => {
      const text = present(harness.routeNativeElement).textContent;
      expect(text).toContain('Abomination Vaults');
      expect(text).toContain('Members');
      expect(present(harness.routeNativeElement).querySelector('table')).not.toBeNull();
    });
  });

  it('says so when the user has no campaigns', async () => {
    const harness = await open();
    listRequest(TestBed.inject(HttpTestingController)).flush(pageJson([]));
    await harness.fixture.whenStable();

    await vi.waitFor(() => {
      expect(present(harness.routeNativeElement).textContent).toContain('No campaigns yet');
    });
  });

  it('asks for the page and the name the user picks, and says where they are', async () => {
    const harness = await open();
    const http = TestBed.inject(HttpTestingController);
    const first = listRequest(http);
    expect(askedFor(first).get('page')).toBe('1');
    expect(askedFor(first).get('filters')).toBe('[]');
    first.flush(pageJson([campaignJson('Abomination Vaults', 1)], 30));
    await harness.fixture.whenStable();

    await vi.waitFor(() => {
      expect(present(harness.routeNativeElement).textContent).toContain('Page 1 of 2, 30 campaigns');
    });

    const next = [...present(harness.routeNativeElement).querySelectorAll('button')].find((button) =>
      button.textContent.includes('Next page'),
    );

    present(next).click();
    await vi.waitFor(() => {
      expect(askedFor(listRequest(http)).get('page')).toBe('2');
    });
  });

  it('narrows the list to the names containing what the user searches for', async () => {
    const harness = await open();
    const http = TestBed.inject(HttpTestingController);
    listRequest(http).flush(pageJson([campaignJson('Abomination Vaults', 1)]));
    await harness.fixture.whenStable();

    const search = present(
      present(harness.routeNativeElement).querySelector<HTMLInputElement>('fr-search-input input'),
    );

    search.value = 'king';
    search.dispatchEvent(new Event('input'));

    await vi.waitFor(() => {
      const asked = listRequest(http);
      const filters: unknown = JSON.parse(String(askedFor(asked).get('filters')));

      expect(filters).toStrictEqual([{ property: 'name', operator: 'contains', values: ['king'] }]);
      asked.flush(pageJson([]));
    });
    await harness.fixture.whenStable();

    await vi.waitFor(() => {
      expect(present(harness.routeNativeElement).textContent).toContain('No campaigns match these filters');
    });
  });

  it('restores the chips and the words from the address', async () => {
    const chips = campaignFilterCodec().encode([{ field: 'members', operator: 'between', values: ['2', '4'] }]);
    const harness = await open(`/campaigns?f=${encodeURIComponent(chips)}&q=king`);
    const first = listRequest(TestBed.inject(HttpTestingController));
    const filters: unknown = JSON.parse(String(askedFor(first).get('filters')));

    expect(filters).toStrictEqual([
      { property: 'members', operator: 'between', values: ['2', '4'] },
      { property: 'name', operator: 'contains', values: ['king'] },
    ]);
    first.flush(pageJson([]));
    await harness.fixture.whenStable();
  });

  it('drops every chip and the words, and starts over at the first page, when the filters are cleared', async () => {
    const harness = await open('/campaigns?q=king');
    const http = TestBed.inject(HttpTestingController);
    listRequest(http).flush(pageJson([]));
    await harness.fixture.whenStable();

    const clear = await vi.waitFor(() => {
      const button = [...present(harness.routeNativeElement).querySelectorAll('button')].find((candidate) =>
        candidate.textContent.includes('Clear filters'),
      );

      return present(button);
    });

    clear.click();

    await vi.waitFor(() => {
      const asked = listRequest(http);

      expect(askedFor(asked).get('filters')).toBe('[]');
      expect(askedFor(asked).get('page')).toBe('1');
      asked.flush(pageJson([campaignJson('Abomination Vaults', 1)]));
    });
  });

  it('opens the new campaign under the feature route after create', async () => {
    const harness = await open();
    const http = TestBed.inject(HttpTestingController);
    listRequest(http).flush(pageJson([]));
    await harness.fixture.whenStable();

    const root = present(harness.routeNativeElement);
    // Text comes from the route's `campaign` message scope, loaded with the page's code.
    expect(root.textContent).toContain('New campaign');
    const name = present(root.querySelector('input'));
    name.value = 'Abomination Vaults';
    name.dispatchEvent(new Event('input'));
    harness.detectChanges();
    present(root.querySelector<HTMLButtonElement>('button[type="submit"]')).click();
    await harness.fixture.whenStable();

    const create = http.expectOne({ method: 'POST', url: '/api/campaigns' });
    expect(create.request.body).toStrictEqual({ name: 'Abomination Vaults' });
    create.flush(campaignJson('Abomination Vaults', 1));

    const router = TestBed.inject(Router);
    await vi.waitFor(() => {
      expect(router.url).toBe(`/campaigns/${id}`);
    });
  });
});
