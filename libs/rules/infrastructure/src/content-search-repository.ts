import { SearchTotal } from '@pioneer/rules/sdk';
import type { ContentId, ContentPackId, ContentSearchQuery, ContentSearchResult } from '@pioneer/rules/sdk';
import { and, asc, count, desc, eq, isNull } from 'drizzle-orm';
import type { BunSQLDatabase } from 'drizzle-orm/bun-sql';

import { kindFilter, legacyFilter, localeMatch, packFilter } from './content-scope';
import { contentEntries, contentEntrySearch, contentPacks } from './content.table';

type Database = BunSQLDatabase;

/** A search to run: the caller's `ContentSearchQuery`, with `packs` cut down to the homebrew packs the caller may read. */
export interface ContentSearchCriteria extends Omit<ContentSearchQuery, 'packs'> {
  readonly packs: ReadonlyArray<ContentPackId>;
}

/** Full-text search over the content tables (content-model.md, "Search"); the seed writes the vectors it matches. */
export class ContentSearchRepository {
  readonly #db: Database;

  public constructor(db: Database) {
    this.#db = db;
  }

  /**
   * The entries whose name or description matches the words of `query`, best first: a hit in the name outranks one in the
   * description, and ties fall to the name and then the id so a page boundary never moves. Official packs are always
   * searched; a homebrew pack only when it is in `packs`. The words are read the way a search box is used
   * (`websearch_to_tsquery`: quotes, `or` and `-`), so no input is a syntax error.
   */
  public async search({
    query,
    locale,
    kinds,
    packs,
    legacy,
    limit,
    offset,
  }: ContentSearchCriteria): Promise<ContentSearchResult> {
    const { matched, rank } = localeMatch(locale, query);

    const matches = and(
      matched,
      isNull(contentEntries.archivedAt),
      kindFilter(kinds),
      packFilter(packs),
      legacyFilter(legacy),
    );

    const [rows, [total]] = await Promise.all([
      this.#db
        .select({ id: contentEntries.id })
        .from(contentEntrySearch)
        .innerJoin(contentEntries, eq(contentEntries.id, contentEntrySearch.entryId))
        .innerJoin(contentPacks, eq(contentPacks.id, contentEntries.packId))
        .where(matches)
        .orderBy(desc(rank), asc(contentEntries.name), asc(contentEntries.id))
        .limit(limit)
        .offset(offset),
      this.#db
        .select({ matched: count() })
        .from(contentEntrySearch)
        .innerJoin(contentEntries, eq(contentEntries.id, contentEntrySearch.entryId))
        .innerJoin(contentPacks, eq(contentPacks.id, contentEntries.packId))
        .where(matches),
    ]);

    return { ids: rows.map(({ id }): ContentId => id), total: SearchTotal.parse(total?.matched ?? 0) };
  }
}
