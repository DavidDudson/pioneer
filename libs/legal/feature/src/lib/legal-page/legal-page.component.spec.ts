import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { frontierMessages } from '@pioneer/frontier';
import { provideI18n } from '@pioneer/shared/web';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { describe, expect, it } from 'vitest';

import { legalRoutes } from '../legal.routes';
import { LEGAL_BOOKS } from './legal-books';
import { LEGAL_IMPORTS } from './legal-imports';
import { ORC_ATTRIBUTION } from './orc-attribution';

function present<TValue>(value: TValue | null | undefined): TValue {
  if (value === null || value === undefined) {
    throw new Error('Expected element to be rendered');
  }

  return value;
}

/** The card whose level-2 heading reads `heading`. */
function section(root: HTMLElement, heading: string): HTMLElement {
  const title = [...root.querySelectorAll('h2')].find((element) => element.textContent.trim() === heading);

  return present(title?.closest<HTMLElement>('fr-card'));
}

async function renderLegalPage(): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'legal', children: legalRoutes }]),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideTanStackQuery(new QueryClient({ defaultOptions: { queries: { retry: false } } })),
      provideI18n({ en: async () => frontierMessages }),
    ],
  });
  const harness = await RouterTestingHarness.create('/legal');
  await harness.fixture.whenStable();

  return present(harness.routeNativeElement);
}

describe('LegalPage', () => {
  it('shows the Paizo, ORC, OGL, books and Foundry notices without an account', async () => {
    const root = await renderLegalPage();
    // Text comes from the route's `legal` message scope, loaded with the page's code.
    const headings = [...root.querySelectorAll('h1, h2')].map((heading) => heading.textContent.trim());
    expect(headings).toStrictEqual([
      'Legal',
      'Paizo Community Use Policy',
      'ORC License',
      'Open Game License',
      'Books',
      'Foundry VTT pf2e system',
      'Content caches',
    ]);
    expect(root.textContent).toContain('We are expressly prohibited from charging you to use or access this content.');
    // ORC License section III(a), verbatim.
    expect(root.textContent).toContain(
      'This product is licensed under the ORC License located at the Library of Congress at TX 9-307-067 and available online at various locations. All warranties are disclaimed as set forth therein.',
    );
    expect(root.textContent).toContain('This product contains no Expressly Designated Licensed Material.');
    expect(root.textContent).toContain('not affiliated with Foundry Gaming LLC');
  });

  it('credits every upstream ORC work as a list item, Monster Core included', async () => {
    const root = await renderLegalPage();

    const credits = [...section(root, 'ORC License').querySelectorAll('ul [role="listitem"]')].map((item) =>
      item.textContent.trim(),
    );

    expect(credits).toHaveLength(ORC_ATTRIBUTION.flatMap((group) => group.works).length);
    expect(credits).toContain('Pathfinder NPC Core © 2025, Paizo Inc.');
    expect(credits.some((credit) => credit.startsWith('Pathfinder Monster Core © 2024, Paizo Inc.'))).toBe(true);
  });

  it('links the policy, Paizo, the ORC License, the Open Game License, each pack release and the repository', async () => {
    const root = await renderLegalPage();

    const links = [...root.querySelectorAll('a:not(pio-content-caches a)')].map((link) => link.getAttribute('href'));

    expect(links.slice(0, 4)).toStrictEqual([
      'https://paizo.com/licenses/communityuse',
      'https://paizo.com',
      'https://paizo.com/orclicense',
      'https://github.com/foundryvtt/pf2e/blob/pf2e-8.6.0/static/licenses/OpenGameLicense.md',
    ]);
    expect(links.slice(4, -1)).toStrictEqual(LEGAL_IMPORTS.map((imported) => imported.url));
    expect(links.at(-1)).toBe('https://github.com/foundryvtt/pf2e');
  });

  it('lists every registered book in registry order with its publisher and licence', async () => {
    const root = await renderLegalPage();

    const books = [...section(root, 'Books').querySelectorAll('[role="listitem"]')];

    const rows = books.map((book) => ({
      title: book.querySelector('fr-text')?.textContent.trim(),
      license: /Paizo · (?<license>.+)$/u.exec(book.textContent.trim())?.groups?.['license'],
    }));

    expect(rows).toHaveLength(LEGAL_BOOKS.length);
    expect(rows[0]).toStrictEqual({ title: 'Player Core', license: 'ORC License' });
    expect(rows.find((row) => row.title === 'Bestiary')).toStrictEqual({
      title: 'Bestiary',
      license: 'Open Game License 1.0a',
    });
    expect(new Set(rows.map((row) => row.license))).toStrictEqual(
      new Set(['ORC License', 'Open Game License 1.0a', undefined]),
    );
    expect(rows.find((row) => row.title === 'Pioneer Extra Rules')?.license).toBeUndefined();
  });

  it('names the Foundry release each official pack was imported from, and that it has been edited since', async () => {
    const root = await renderLegalPage();

    const foundry = section(root, 'Foundry VTT pf2e system');
    const packs = [...foundry.querySelectorAll('[role="listitem"]')].map((item) => item.textContent.trim());

    expect(packs).toHaveLength(LEGAL_IMPORTS.length);
    expect(packs[0]).toMatch(/^Player Core\s*Foundry release pf2e-8\.6\.0$/u);
    expect(packs.every((pack) => pack.endsWith('Foundry release pf2e-8.6.0'))).toBe(true);
    expect(foundry.textContent).toContain('then corrected and enriched by Pioneer contributors');
  });
});
