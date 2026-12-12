import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { ContentFacetQuery, ContentListQuery } from '@pioneer/rules/rule-elements';
import type { PackContents } from '@pioneer/rules/rule-elements';
import { ContentText, EntryTextField } from '@pioneer/rules/sdk';
import { ContentLocale, fixedClock, newId } from '@pioneer/shared/kernel';
import { createTestDatabase, testDatabaseUrl } from '@pioneer/shared/server/testing';
import type { TestDatabase } from '@pioneer/shared/server/testing';
import { eq } from 'drizzle-orm';

import { ContentListRepository } from './content-list-repository';
import type { ContentFacetCriteria, ContentListCriteria } from './content-list-repository';
import { seedContentPacks } from './content-seed';
import { contentEntries, contentEntryTexts } from './content.table';
import { languagePack, loader } from './testing/language-packs';

/**
 * The content list and its facet counts against a throwaway Postgres database (see createTestDatabase), over the facets
 * the seed stores. Skipped when TEST_DATABASE_URL is unset; CI always sets it. Each test seeds its own pack and finds its
 * entries by words of its own, so tests share the database.
 */
const adminUrl = testDatabaseUrl();
const seededAt = fixedClock('2026-10-10T10:00:00Z');
const at = '2026-10-10T10:00:00Z';

function listing(query: Readonly<Record<string, string>>): ContentListCriteria {
  return { ...ContentListQuery.parse(query), packs: [] };
}

function counting(query: Readonly<Record<string, string>>): ContentFacetCriteria {
  return { ...ContentFacetQuery.parse(query), packs: [] };
}

const traitsIs = (value: string): string => JSON.stringify([{ property: 'traits', operator: 'is', values: [value] }]);

describe.skipIf(adminUrl === undefined)('content list (postgres)', () => {
  let database: TestDatabase;
  let repository: ContentListRepository;

  beforeAll(async () => {
    database = await createTestDatabase(adminUrl ?? '');
    repository = new ContentListRepository(database.db);
  });

  afterAll(async () => {
    await database.drop();
  });

  async function seed(contents: PackContents): Promise<void> {
    await seedContentPacks(database.db, [loader(contents)], seededAt);
  }

  async function names(query: Readonly<Record<string, string>>): Promise<ReadonlyArray<string>> {
    const { entries } = await repository.list(listing(query));

    return entries.map(({ name }) => String(name));
  }

  test('lists entries by name with a total, without their descriptions, a page at a time', async () => {
    await seed(
      languagePack('list-paging', [
        { slug: 'cairn', name: 'Cairn paging', text: 'Stones.' },
        { slug: 'bramble', name: 'Bramble paging' },
        { slug: 'alder', name: 'Alder paging' },
      ]),
    );

    const first = await repository.list(listing({ query: 'paging', kinds: 'language', limit: '2' }));
    const second = await repository.list(listing({ query: 'paging', kinds: 'language', limit: '2', offset: '2' }));

    expect(first.entries.map(({ name }) => String(name))).toEqual(['Alder paging', 'Bramble paging']);
    expect(second.entries.map(({ name }) => String(name))).toEqual(['Cairn paging']);
    expect([Number(first.total), Number(second.total)]).toEqual([3, 3]);
    expect(second.entries.flatMap(({ description }) => description)).toEqual([]);
  });

  test('sorts by the column asked for, either way', async () => {
    await seed(
      languagePack('list-sort', [
        { slug: 'b', name: 'Beta sorting' },
        { slug: 'a', name: 'Alpha sorting' },
      ]),
    );

    expect(await names({ query: 'sorting', sort: 'name' })).toEqual(['Alpha sorting', 'Beta sorting']);
    expect(await names({ query: 'sorting', sort: 'name', direction: 'desc' })).toEqual([
      'Beta sorting',
      'Alpha sorting',
    ]);
  });

  test('keeps what the filters keep: a pick, an exclusion and a property no entry has a value for', async () => {
    await seed(languagePack('list-filters', [{ slug: 'a', name: 'Filtered one' }]));

    expect(await names({ query: 'filtered', filters: traitsIs('humanoid') })).toEqual(['Filtered one']);
    expect(await names({ query: 'filtered', filters: traitsIs('fire') })).toEqual([]);

    const notHumanoid = JSON.stringify([{ property: 'traits', operator: 'isNot', values: ['humanoid'] }]);

    expect(await names({ query: 'filtered', filters: notHumanoid })).toEqual([]);
  });

  test('the words rank the best match first when no sort is asked for', async () => {
    await seed(
      languagePack('list-rank', [
        { slug: 'a', name: 'Quiet lantern', text: 'A glowing ranking light.' },
        { slug: 'b', name: 'Ranking lantern' },
      ]),
    );

    expect(await names({ query: 'ranking' })).toEqual(['Ranking lantern', 'Quiet lantern']);
  });

  test('an archived entry is not listed', async () => {
    const pack = languagePack('list-archived', [
      { slug: 'kept', name: 'Kept archived' },
      { slug: 'gone', name: 'Gone archived' },
    ]);

    await seed(pack);
    await database.db
      .update(contentEntries)
      .set({ archivedAt: at })
      .where(eq(contentEntries.name, ContentText.parse('Gone archived')));

    expect(await names({ query: 'archived' })).toEqual(['Kept archived']);
  });

  test('names come in the locale asked for, the source name where there is no translation', async () => {
    const pack = languagePack('list-locale', [
      { slug: 'a', name: 'Locale alpha' },
      { slug: 'b', name: 'Locale beta' },
    ]);

    await seed(pack);

    const [alpha] = pack.entries;

    if (alpha === undefined) {
      throw new Error('Expected an entry');
    }

    await database.db.insert(contentEntryTexts).values({
      id: newId(),
      entryId: alpha.id,
      locale: ContentLocale.parse('fr'),
      field: EntryTextField.Name,
      text: ContentText.parse('Locale alpha en français'),
      updatedAt: at,
    });

    expect(await names({ query: 'locale', locale: 'fr', sort: 'name' })).toEqual([
      'Locale alpha en français',
      'Locale beta',
    ]);
  });

  test('counts the values of a property among the entries kept, most common first', async () => {
    await seed(
      languagePack('list-facets', [
        { slug: 'a', name: 'Counted one' },
        { slug: 'b', name: 'Counted two' },
      ]),
    );

    const page = await repository.facets(counting({ property: 'traits', query: 'counted' }));

    expect(page.items).toEqual([{ value: 'humanoid', count: 2 }]);
    expect(page.total).toBe(1);

    const own = await repository.facets(
      counting({ property: 'traits', query: 'counted', filters: traitsIs('humanoid') }),
    );

    // The property's own pick does not hide the other values.
    expect(own.items).toEqual([{ value: 'humanoid', count: 2 }]);
  });
});
