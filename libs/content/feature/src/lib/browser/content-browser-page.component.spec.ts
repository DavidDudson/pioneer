import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { FilterOperator, frontierMessages } from '@pioneer/frontier';
import { FilterBar } from '@pioneer/frontier/data';
import { CONTENT_SCOPE } from '@pioneer/rules/data-access';
import { prebuildContentTesting, provideContentTesting, TestContentDelivery } from '@pioneer/rules/data-access/testing';
import { contentPackId } from '@pioneer/rules/sdk';
import type { ContentPackId } from '@pioneer/rules/sdk';
import { provideI18n } from '@pioneer/shared/web';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { contentRoutes } from '../content.routes';
import { BROWSE_LOADER, HOMEBREW_LOADER } from '../testing/browse-fixtures';

function present<TValue>(value: TValue | null | undefined): TValue {
  if (value === null || value === undefined) {
    throw new Error('Expected element to be rendered');
  }

  return value;
}

interface Opened {
  readonly root: HTMLElement;
  readonly harness: RouterTestingHarness;
  readonly delivery: TestContentDelivery;
}

async function open(url: string, homebrew: ReadonlyArray<ContentPackId> = []): Promise<Opened> {
  const delivery = new TestContentDelivery([BROWSE_LOADER], [HOMEBREW_LOADER]);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'content', children: contentRoutes }]),
      provideI18n({ en: async () => frontierMessages }),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideTanStackQuery(new QueryClient({ defaultOptions: { queries: { retry: false } } })),
      ...provideContentTesting(delivery),
      {
        provide: CONTENT_SCOPE,
        useValue: signal({ homebrew, legacy: true, ready: true }),
      },
    ],
  });
  const harness = await RouterTestingHarness.create(url);

  return { root: present(harness.routeNativeElement), harness, delivery };
}

/** The names in the table's first column, in order; empty while the entries load. */
const listed = (root: HTMLElement): Array<string> =>
  [...root.querySelectorAll('fr-table tbody tr')].map((row) => present(row.querySelector('td')).textContent.trim());

/** The list once it has loaded and holds `count` entries. */
async function loaded(root: HTMLElement, count: number): Promise<Array<string>> {
  await vi.waitFor(() => {
    expect(listed(root)).toHaveLength(count);
  });

  return listed(root);
}

/** The filter bar the page draws. */
const barOf = (harness: RouterTestingHarness): FilterBar =>
  // SAFETY: the query is by the FilterBar directive, so the debug element's instance is one; componentInstance is typed any.
  present(harness.fixture.debugElement.query(By.directive(FilterBar))).componentInstance as FilterBar;

/** The chip whose label starts with `label`, in the filters or the kinds. */
const chip = (root: HTMLElement, label: string): HTMLElement =>
  present(
    [...root.querySelectorAll<HTMLElement>('button[aria-pressed]')].find((each) =>
      each.textContent.trim().startsWith(label),
    ),
  );

/** The table's column headers, left to right. */
const headers = (root: HTMLElement): Array<string> =>
  [...root.querySelectorAll('fr-table thead th')].map((header) => header.textContent.trim());

describe('ContentBrowserPage', () => {
  beforeAll(async () => {
    await prebuildContentTesting([BROWSE_LOADER]);
  }, 60_000);

  it('opens on feats, by name, without an account', async () => {
    const { root } = await open('/content');
    await expect(loaded(root, 4)).resolves.toStrictEqual([
      'Incredible-initiative',
      'Power-attack',
      'Shield-block',
      'Toughness',
    ]);
  });

  it('lists a homebrew entry from the packs in scope, and none without them', async () => {
    const official = await open('/content');
    await expect(loaded(official.root, 4)).resolves.not.toContain('Brew-strike');
    TestBed.resetTestingModule();
    const scoped = await open('/content', [contentPackId(HOMEBREW_LOADER.id)]);
    await expect(loaded(scoped.root, 5)).resolves.toContain('Brew-strike');
  });

  it('previews an entry from its name in the table, with a link to open it', async () => {
    const { root } = await open('/content');
    await loaded(root, 4);

    const name = present(
      [...root.querySelectorAll('fr-table tbody a')].find((link) => link.textContent.trim() === 'Power-attack'),
    );

    name.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await vi.waitFor(() => {
      const card = present(document.querySelector('[role="tooltip"]'));
      expect(card.textContent).toContain('Power-attack');
      expect(card.querySelector('a')?.getAttribute('href')).toBe('/content/feat/power-attack');
    });
  });

  it('restores a filtered list from its link', async () => {
    const { root } = await open('/content?kind=feat&f=traits:fighter');
    await expect(loaded(root, 2)).resolves.toStrictEqual(['Power-attack', 'Shield-block']);
  });

  it('restores an exclusion and a range from its link', async () => {
    const { root } = await open('/content?kind=feat&f=traits:!fighter~level:..1');
    await expect(loaded(root, 1)).resolves.toStrictEqual(['Toughness']);
  });

  it('writes a filter set in the bar to the link and lists what the server keeps', async () => {
    const { root, harness } = await open('/content');
    await loaded(root, 4);
    barOf(harness).value.set([{ field: 'traits', operator: FilterOperator.Is, values: ['fighter'] }]);

    await expect(loaded(root, 2)).resolves.toStrictEqual(['Power-attack', 'Shield-block']);
    expect(TestBed.inject(Router).url).toContain('f=traits:fighter');
    harness.fixture.destroy();
  });

  it('keeps several chips of one property, including and excluding', async () => {
    const { root, harness } = await open('/content?kind=feat&f=traits:fighter~traits:!flourish');
    await expect(loaded(root, 1)).resolves.toStrictEqual(['Shield-block']);
    expect(
      barOf(harness)
        .value()
        .filter(({ field }) => field === 'traits'),
    ).toHaveLength(2);
    harness.fixture.destroy();
  });

  it('offers a value the link excludes though no entry left has it, so the chip can be cleared', async () => {
    const { root, harness } = await open('/content?kind=feat&f=traits:!zzz-unheard');
    await loaded(root, 4);

    const traits = barOf(harness)
      .fields()
      .find(({ id }) => id === 'traits');

    expect(traits?.options?.map(({ value }) => value)).toContain('zzz-unheard');

    barOf(harness).value.set([]);
    await vi.waitFor(() => {
      expect(TestBed.inject(Router).url).not.toContain('zzz-unheard');
    });
    harness.fixture.destroy();
  });

  it('lists another kind when it is picked, keeping the filters it shares', async () => {
    const { root } = await open('/content?kind=feat&f=level:..1');
    await loaded(root, 3);
    chip(root, 'Spells').click();
    await expect(loaded(root, 4)).resolves.toContain('Heal');
    expect(TestBed.inject(Router).url).toContain('kind=feat,spell');
  });

  it('lists creatures with their role, size, Hit Points and Armor Class', async () => {
    const { root } = await open('/content?kind=creature');
    await expect(loaded(root, 1)).resolves.toStrictEqual(['Giant Rat']);
    expect(headers(root)).toStrictEqual(expect.arrayContaining(['Role', 'Size', 'HP', 'AC']));
    const cells = [...root.querySelectorAll('fr-table tbody tr td')].map((cell) => cell.textContent.trim());
    expect(cells).toStrictEqual(expect.arrayContaining(['Monster', 'Small', '8', '14']));
  });

  it('keeps the creature columns out of a list with no creature', async () => {
    const { root } = await open('/content?kind=feat');
    await loaded(root, 4);
    expect(headers(root)).not.toContain('HP');
  });

  it('shows the feat columns, from the feat properties, in a list of feats only', async () => {
    const { root } = await open('/content?kind=feat');
    await loaded(root, 4);
    expect(headers(root)).toStrictEqual(
      expect.arrayContaining(['Name', 'Level', 'Category', 'Actions', 'Traits', 'Prerequisites', 'Source']),
    );
  });

  it('leaves the feat columns out of a list of another kind', async () => {
    const { root } = await open('/content?kind=creature');
    await loaded(root, 1);
    expect(headers(root)).not.toContain('Category');
    expect(headers(root)).not.toContain('Prerequisites');
  });

  it('keeps the generic columns for a list of feats and another kind', async () => {
    const { root } = await open('/content?kind=feat,spell');
    await loaded(root, 6);
    expect(headers(root)).toContain('Kind');
    expect(headers(root)).not.toContain('Category');
    expect(headers(root)).not.toContain('Prerequisites');
  });

  it('filters creatures by role and size from the link', async () => {
    const { root } = await open('/content?kind=creature&f=role:monster~size:small');
    await expect(loaded(root, 1)).resolves.toStrictEqual(['Giant Rat']);
  });

  it('keeps a creature out of a list the role filter rules out', async () => {
    const { root } = await open('/content?kind=creature&f=role:npc');
    await vi.waitFor(() => {
      expect(root.textContent).toContain('Nothing matches');
    });
  });

  it('keeps a kind picked when it is the last one deselected', async () => {
    const { root } = await open('/content?kind=feat');
    await loaded(root, 4);
    chip(root, 'Feats').click();
    await vi.waitFor(() => {
      expect(TestBed.inject(Router).url).not.toMatch(/kind=(?:&|$)/u);
    });
    await loaded(root, 4);
    expect(chip(root, 'Feats').getAttribute('aria-pressed')).toBe('true');
  });

  it('says so when no entry matches', async () => {
    const { root } = await open('/content?kind=feat&f=traits:fighter,!fighter~level:9..');
    await vi.waitFor(() => {
      expect(root.textContent).toContain('Nothing matches');
    });
  });

  describe('table view', () => {
    it('shows the filters of the link as chips in the filter bar', async () => {
      const { root } = await open('/content?kind=feat&f=traits:fighter');
      await loaded(root, 2);
      expect(present(root.querySelector('fr-filter-bar')).textContent).toContain('fighter');
    });

    it('ignores the per-facet params of an old link', async () => {
      const { root } = await open('/content?kind=feat&f.traits=fighter');
      await expect(loaded(root, 4)).resolves.toHaveLength(4);
    });

    it('hides the kind column for one kind and shows it for several', async () => {
      const { root } = await open('/content?kind=feat');
      await expect(loaded(root, 4)).resolves.toHaveLength(4);
      expect(headers(root).join(' ')).not.toContain('Kind');
      chip(root, 'Spells').click();
      await vi.waitFor(() => {
        expect(headers(root).join(' ')).toContain('Kind');
      });
    });

    it('restores the shown columns, in order, from the link', async () => {
      const { root } = await open('/content?kind=feat&c=name,kind,lvl');
      await expect(loaded(root, 4)).resolves.toHaveLength(4);
      expect(headers(root).join(' ')).toContain('Kind');
      expect(headers(root).join(' ')).not.toContain('Source');
      expect(headers(root).slice(0, 3)).toStrictEqual(['Name', 'Kind', 'Level']);
    });

    it('writes a sort to the link and restores it', async () => {
      const { root } = await open('/content?kind=feat&s=-name');
      await expect(loaded(root, 4)).resolves.toStrictEqual([
        'Toughness',
        'Shield-block',
        'Power-attack',
        'Incredible-initiative',
      ]);
    });

    it('drops params it does not know', async () => {
      const { root } = await open('/content?kind=feat&s=zzz&c=*&n=-1&x=1');
      await expect(loaded(root, 4)).resolves.toHaveLength(4);
    });
  });

  describe('search', () => {
    it('lists what the server found for the words in the link, and keeps them in the search box', async () => {
      const { root } = await open('/content?kind=feat&q=power');
      await expect(loaded(root, 1)).resolves.toStrictEqual(['Power-attack']);
      expect(present(root.querySelector<HTMLInputElement>('fr-search-input input')).value).toBe('power');
    });

    it('applies the filters to the matches', async () => {
      const { root } = await open('/content?kind=feat&q=i&f=traits:fighter');
      await expect(loaded(root, 1)).resolves.toStrictEqual(['Shield-block']);
    });

    it('searches only the kinds picked', async () => {
      const { root } = await open('/content?kind=spell&q=power');
      await vi.waitFor(() => {
        expect(root.textContent).toContain('No entry matches those words');
      });
    });

    it('writes typed words to the link and lists the matches', async () => {
      const { root } = await open('/content?kind=feat');
      await expect(loaded(root, 4)).resolves.toHaveLength(4);
      const box = present(root.querySelector<HTMLInputElement>('fr-search-input input'));
      box.value = 'tough';
      box.dispatchEvent(new Event('input'));
      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      await expect(loaded(root, 1)).resolves.toStrictEqual(['Toughness']);
      expect(TestBed.inject(Router).url).toContain('q=tough');
    });

    it('lists everything again when the words are cleared', async () => {
      const { root } = await open('/content?kind=feat&q=tough');
      await loaded(root, 1);
      present(root.querySelector<HTMLElement>('fr-search-input button')).click();
      await expect(loaded(root, 4)).resolves.toHaveLength(4);
      expect(TestBed.inject(Router).url).not.toContain('q=');
    });

    it('says the search failed when the server cannot be reached', async () => {
      const { root, delivery } = await open('/content?kind=feat');
      await expect(loaded(root, 4)).resolves.toHaveLength(4);
      delivery.offline = true;
      await TestBed.inject(Router).navigateByUrl('/content?kind=feat&q=power');
      await vi.waitFor(() => {
        expect(root.textContent).toContain('The search could not be completed');
      });
    });
  });
});
