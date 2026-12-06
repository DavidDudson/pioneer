import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { FilterField } from '@pioneer/frontier';
import { describe, expect, it } from 'vitest';

import type { ContentBrowserList } from '../browser-list';
import { ContentBrowserTier } from '../browser-state';
import type { ContentBrowserState } from '../browser-state';
import {
  BROWSER_FIELDS,
  BROWSER_LIST,
  BROWSER_ROWS,
  FILTERED_STATE,
  HIDDEN_FIELDS,
  LEGACY_LIST,
  LISTING_STATE,
  loaded,
  PICKED_STATE,
  REPLACED_LIST,
  REPLACEMENT_NAME,
  SHIELD_BLOCK,
  SHIELD_BLOCK_CARD,
} from '../testing/browser-fixtures';
import { provideContentUiI18nTesting } from '../testing/provide-content-ui-testing';
import { ContentBrowserView } from './content-browser-view.component';

const FIRST_ROW = BROWSER_ROWS[0]?.name ?? '';

/** What the view is given besides the tier and the state: the list and the filter bar's fields. */
interface Shown {
  readonly list?: ContentBrowserList;
  readonly fields?: ReadonlyArray<FilterField>;
}

/** Renders the view at `tier` over `state`, with the same list and entry whatever the tier. */
async function render(
  tier: ContentBrowserTier,
  state: ContentBrowserState,
  shown: Shown = {},
): Promise<ComponentFixture<ContentBrowserView>> {
  TestBed.configureTestingModule({ providers: [provideRouter([]), ...provideContentUiI18nTesting()] });
  const fixture = TestBed.createComponent(ContentBrowserView);
  fixture.componentRef.setInput('tier', tier);
  fixture.componentRef.setInput('state', state);
  fixture.componentRef.setInput('kindOptions', []);
  fixture.componentRef.setInput('fields', shown.fields ?? BROWSER_FIELDS);
  fixture.componentRef.setInput('list', loaded(shown.list ?? BROWSER_LIST));
  fixture.componentRef.setInput('entry', loaded({ card: SHIELD_BLOCK_CARD, stores: [], untranslated: false }));
  fixture.componentRef.setInput('columns', []);
  await fixture.whenStable();

  return fixture;
}

const has = (fixture: ComponentFixture<ContentBrowserView>, selector: string): boolean =>
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  (fixture.nativeElement as HTMLElement).querySelector(selector) !== null;

const count = (fixture: ComponentFixture<ContentBrowserView>, selector: string): number =>
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  (fixture.nativeElement as HTMLElement).querySelectorAll(selector).length;

const text = (fixture: ComponentFixture<ContentBrowserView>): string =>
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  (fixture.nativeElement as HTMLElement).textContent;

describe('ContentBrowserView page tier', () => {
  it('shows the search over the list', async () => {
    const fixture = await render(ContentBrowserTier.Page, LISTING_STATE);
    expect(has(fixture, 'fr-search-input')).toBe(true);
  });

  it('shows the filter bar', async () => {
    const fixture = await render(ContentBrowserTier.Page, LISTING_STATE);
    expect(has(fixture, 'fr-filter-bar')).toBe(true);
  });

  it('keeps several chips of one property, and a chip whose value the server counted none of', async () => {
    const fixture = await render(ContentBrowserTier.Page, FILTERED_STATE, { fields: HIDDEN_FIELDS });
    expect(count(fixture, 'fr-filter-chip')).toBeGreaterThanOrEqual(2);
    expect(text(fixture)).toContain('Evil');
    expect(text(fixture)).toContain('Fighter');
  });

  it('offers the next page of entries', async () => {
    const fixture = await render(ContentBrowserTier.Page, LISTING_STATE, { list: { ...BROWSER_LIST, hasMore: true } });
    expect(text(fixture)).toContain('Load more');
  });

  it('shows the entries in a table', async () => {
    const fixture = await render(ContentBrowserTier.Page, LISTING_STATE);
    expect(has(fixture, 'fr-table')).toBe(true);
  });

  it('leaves an entry to its own route, even with one in the state', async () => {
    const fixture = await render(ContentBrowserTier.Page, PICKED_STATE);
    expect(has(fixture, 'pio-entry-preview')).toBe(false);
  });
});

describe('ContentBrowserView panel tier', () => {
  it('shows the search', async () => {
    const fixture = await render(ContentBrowserTier.Panel, LISTING_STATE);
    expect(has(fixture, 'fr-search-input')).toBe(true);
  });

  it('shows the compact filter bar', async () => {
    const fixture = await render(ContentBrowserTier.Panel, LISTING_STATE);
    expect(has(fixture, 'fr-filter-bar')).toBe(true);
  });

  it('lists the entries compactly, not in a table', async () => {
    const fixture = await render(ContentBrowserTier.Panel, LISTING_STATE);
    expect(has(fixture, 'fr-table')).toBe(false);
  });

  it('names the entries it lists', async () => {
    const fixture = await render(ContentBrowserTier.Panel, LISTING_STATE);
    expect(text(fixture)).toContain(FIRST_ROW);
  });

  it('badges a legacy entry in the list', async () => {
    const fixture = await render(ContentBrowserTier.Panel, LISTING_STATE, { list: LEGACY_LIST });
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('fr-list-item fr-badge')).toHaveLength(1);
    expect(text(fixture)).toContain('Legacy');
  });

  it('says which entry replaces a legacy one, with a link to it', async () => {
    const fixture = await render(ContentBrowserTier.Panel, LISTING_STATE, { list: REPLACED_LIST });
    expect(text(fixture)).toContain('Replaced by');
    expect(text(fixture)).toContain(REPLACEMENT_NAME);
  });

  it('picks an entry in place when its name is pressed', async () => {
    const fixture = await render(ContentBrowserTier.Panel, LISTING_STATE);
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const names = [...(fixture.nativeElement as HTMLElement).querySelectorAll('fr-list-item button')];
    // SAFETY: names were selected with 'fr-list-item button', so the first entry exists and is a button element.
    (names[0] as HTMLElement).click();
    expect(fixture.componentInstance.state().selected).toStrictEqual(BROWSER_ROWS[0]?.ref);
  });

  it('shows the picked entry instead of the list', async () => {
    const fixture = await render(ContentBrowserTier.Panel, PICKED_STATE);
    expect(has(fixture, 'pio-entry-preview')).toBe(true);
  });

  it('goes back to the list from the entry', async () => {
    const fixture = await render(ContentBrowserTier.Panel, PICKED_STATE);
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const buttons = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
    buttons.find((button) => button.textContent.trim() === 'Back to the list')?.click();
    expect(fixture.componentInstance.state().selected).toBeUndefined();
  });
});

describe('ContentBrowserView preview tier', () => {
  it('shows the picked entry', async () => {
    const fixture = await render(ContentBrowserTier.Preview, PICKED_STATE);
    expect(text(fixture)).toContain('Shield Block');
  });

  it('leaves out the search', async () => {
    const fixture = await render(ContentBrowserTier.Preview, PICKED_STATE);
    expect(has(fixture, 'fr-search-input')).toBe(false);
  });

  it('leaves out the list', async () => {
    const fixture = await render(ContentBrowserTier.Preview, PICKED_STATE);
    expect(has(fixture, 'fr-filter-bar')).toBe(false);
  });

  it('keeps the state it was given', async () => {
    const fixture = await render(ContentBrowserTier.Preview, PICKED_STATE);
    expect(fixture.componentInstance.state().selected).toStrictEqual(SHIELD_BLOCK);
  });
});
