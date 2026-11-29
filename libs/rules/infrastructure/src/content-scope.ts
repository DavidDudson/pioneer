import type { ContentKind, ContentPackId, SearchText } from '@pioneer/rules/sdk';
import { SOURCE_CONTENT_LOCALE } from '@pioneer/shared/kernel';
import type { ContentLocale } from '@pioneer/shared/kernel';
import { and, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';

import { contentEntries, contentEntrySearch, contentPacks } from './content.table';

/** The licence stored for Open Game License content, which is legacy. */
const OGL = 'OGL';

/** How an entry matches a search in a locale, and how well it ranks. */
export interface LocaleMatch {
  readonly matched: SQL | undefined;
  readonly rank: SQL;
}

/**
 * What matches `query` in `locale`, and how well. An entry matches through its vector in the locale, which the
 * translation triggers keep with each field falling back to the entry's own; an entry with no translation in the locale
 * matches through its source-locale vector, read in the source language, so no entry drops out of a search for want
 * of a translation (content-model.md, "Search").
 */
export function localeMatch(locale: ContentLocale, query: SearchText): LocaleMatch {
  const words = sql`websearch_to_tsquery(content_search_config(${locale}), ${query})`;

  if (locale === SOURCE_CONTENT_LOCALE) {
    return {
      matched: and(eq(contentEntrySearch.locale, locale), sql`${contentEntrySearch.vector} @@ ${words}`),
      rank: sql`ts_rank(${contentEntrySearch.vector}, ${words})`,
    };
  }

  const sourceWords = sql`websearch_to_tsquery(content_search_config(${SOURCE_CONTENT_LOCALE}), ${query})`;
  const untranslated = sql`not exists (select 1 from content_entry_search other where other.entry_id = ${contentEntrySearch.entryId} and other.locale = ${locale})`;

  return {
    matched: or(
      and(eq(contentEntrySearch.locale, locale), sql`${contentEntrySearch.vector} @@ ${words}`),
      and(
        eq(contentEntrySearch.locale, SOURCE_CONTENT_LOCALE),
        untranslated,
        sql`${contentEntrySearch.vector} @@ ${sourceWords}`,
      ),
    ),
    rank: sql`ts_rank(${contentEntrySearch.vector}, case when ${contentEntrySearch.locale} = ${locale} then ${words} else ${sourceWords} end)`,
  };
}

/** Every kind when none is named. */
export function kindFilter(kinds: ReadonlyArray<ContentKind>): SQL | undefined {
  return kinds.length === 0 ? undefined : inArray(contentEntries.kind, [...kinds]);
}

/** Official packs have no owner; a homebrew pack is searched only when named. */
export function packFilter(packs: ReadonlyArray<ContentPackId>): SQL | undefined {
  return packs.length === 0
    ? isNull(contentPacks.ownerId)
    : or(isNull(contentPacks.ownerId), inArray(contentPacks.id, [...packs]));
}

/**
 * Legacy content is left out unless asked for: a pack published under the Open Game License, or an entry of any pack
 * that carries that licence itself. An entry without a licence of its own has its pack's. `data` is read as text and parsed
 * again, since the driver stores it as a JSON string, on which `->>` finds nothing.
 */
export function legacyFilter(legacy: boolean): SQL | undefined {
  return legacy
    ? undefined
    : sql`${contentPacks.license} <> ${OGL} and coalesce((${contentEntries.data} #>> '{}')::jsonb ->> 'license', ${contentPacks.license}) <> ${OGL}`;
}

/** What the content list and its counts range over: the criteria both endpoints share, once the packs are cut down. */
export interface ContentScope {
  readonly kinds: ReadonlyArray<ContentKind>;
  readonly packs: ReadonlyArray<ContentPackId>;
  readonly legacy: boolean;
}

/**
 * The live entries of `scope` in the packs it may read, as a condition on `content_entries` alone (the pack is read
 * through a subquery), so a count over the table needs no join.
 */
export function entriesInScope({ kinds, packs, legacy }: ContentScope): SQL | undefined {
  return and(
    isNull(contentEntries.archivedAt),
    kindFilter(kinds),
    sql`exists (select 1 from ${contentPacks} where ${and(eq(contentPacks.id, contentEntries.packId), packFilter(packs), legacyFilter(legacy))})`,
  );
}

/** Whether an entry's name or description match some words, and how well, for ranking the matches. */
export interface TextMatch {
  readonly matches: SQL;
  readonly rank: SQL;
}

/** The condition and rank of the entries whose name or description match `query` in `locale`. */
export function textMatch(locale: ContentLocale, query: SearchText): TextMatch {
  const { matched, rank } = localeMatch(locale, query);
  const own = sql`${contentEntrySearch.entryId} = ${contentEntries.id} and ${matched}`;

  return {
    matches: sql`exists (select 1 from ${contentEntrySearch} where ${own})`,
    rank: sql`(select max(${rank}) from ${contentEntrySearch} where ${own})`,
  };
}
