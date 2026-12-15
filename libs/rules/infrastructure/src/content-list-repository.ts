import { CONTENT_FILTER_PROPERTIES, ContentEntry, ContentSort } from '@pioneer/rules/rule-elements';
import type { ContentFacetQuery, ContentListPage, ContentListQuery } from '@pioneer/rules/rule-elements';
import { EntryTextField, SearchTotal } from '@pioneer/rules/sdk';
import type { ContentPackId, ContentText } from '@pioneer/rules/sdk';
import { SortDirection, SOURCE_CONTENT_LOCALE } from '@pioneer/shared/kernel';
import type { ContentLocale, FacetPage } from '@pioneer/shared/kernel';
import { applyFacetFilters, facetValueCounts } from '@pioneer/shared/server';
import type { FacetColumn } from '@pioneer/shared/server';
import { and, asc, count, desc, eq, sql } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import type { BunSQLDatabase } from 'drizzle-orm/bun-sql';

import { entriesInScope, textMatch } from './content-scope';
import { contentEntries, contentEntryTexts } from './content.table';

type Database = BunSQLDatabase;

/** A list to read: the caller's `ContentListQuery`, with `packs` cut down to the homebrew packs the caller may read. */
export interface ContentListCriteria extends Omit<ContentListQuery, 'packs'> {
  readonly packs: ReadonlyArray<ContentPackId>;
}

/** A count of one property's values: the caller's `ContentFacetQuery`, with `packs` cut down likewise. */
export interface ContentFacetCriteria extends Omit<ContentFacetQuery, 'packs'> {
  readonly packs: ReadonlyArray<ContentPackId>;
}

const FACETS: FacetColumn = { column: contentEntries.facets, kinds: CONTENT_FILTER_PROPERTIES };

/** Rarities from the most common, which the alphabet does not give. */
const RARITY_ORDER = sql`case ${contentEntries.rarity} when 'common' then 0 when 'uncommon' then 1 when 'rare' then 2 else 3 end`;

/** Lists content and counts its facet values in the database (content-model.md, "Filters"; ADR-0090). */
export class ContentListRepository {
  readonly #db: Database;

  public constructor(db: Database) {
    this.#db = db;
  }

  /**
   * A page of the live entries of `kinds` in the packs `packs` allows that the filters and the words of `query` keep.
   * Each comes without its description and with its name in `locale`, falling back to the source name. Ordered by
   * `sort`, or best match first when there are words and no sort; ties fall to the name and the id, so a page
   * boundary never moves.
   */
  public async list(criteria: ContentListCriteria): Promise<ContentListPage> {
    const { locale, query, filters, limit, offset } = criteria;
    const found = query === undefined ? undefined : textMatch(locale, query);
    const where = and(entriesInScope(criteria), applyFacetFilters(filters, FACETS), found?.matches);
    const name = localizedName(locale);

    const [rows, [total]] = await Promise.all([
      this.#db
        .select({ data: contentEntries.data, name })
        .from(contentEntries)
        .leftJoin(contentEntryTexts, translation(locale))
        .where(where)
        .orderBy(...order(criteria, name, found?.rank))
        .limit(limit)
        .offset(offset),
      this.#db.select({ matched: count() }).from(contentEntries).where(where),
    ]);

    return {
      entries: rows.map((row) => listed(row)),
      total: SearchTotal.parse(total?.matched ?? 0),
    };
  }

  /** The values `property` takes among the entries the filters and words keep, each with how many have it. */
  public async facets(criteria: ContentFacetCriteria): Promise<FacetPage> {
    const { locale, query, filters, property, search, page } = criteria;
    const found = query === undefined ? undefined : textMatch(locale, query);
    const scope = and(entriesInScope(criteria), found?.matches);

    return facetValueCounts(
      this.#db,
      { table: contentEntries, facets: FACETS, scope },
      { property, conditions: filters, search, page },
    );
  }
}

/** An entry as the list gives it: named in the locale and without its description. */
function listed({ data, name }: { readonly data: unknown; readonly name: ContentText }): ContentEntry {
  return { ...ContentEntry.parse(data), name, description: [] };
}

/** The name text of the entry in `locale`: joined only for a locale other than the source's. */
function translation(locale: ContentLocale): SQL | undefined {
  return locale === SOURCE_CONTENT_LOCALE
    ? sql`false`
    : and(
        eq(contentEntryTexts.entryId, contentEntries.id),
        eq(contentEntryTexts.locale, locale),
        eq(contentEntryTexts.field, EntryTextField.Name),
      );
}

/** The entry's name in `locale`, the source's when there is no translation. The driver stores the text as a JSON string holding JSON, so it is read twice (as `legacyFilter` reads `data`). */
function localizedName(locale: ContentLocale): SQL<ContentText> {
  return locale === SOURCE_CONTENT_LOCALE
    ? sql<ContentText>`${contentEntries.name}`
    : sql<ContentText>`coalesce((${contentEntryTexts.text} #>> '{}')::jsonb #>> '{}', ${contentEntries.name})`;
}

/** The order of a page: the sort asked for, or the best match first, then the name and the id. */
function order(
  { sort, direction }: Pick<ContentListQuery, 'sort' | 'direction'>,
  name: SQL,
  rank: SQL | undefined,
): ReadonlyArray<SQL> {
  const ordered = direction === SortDirection.Desc ? desc : asc;
  const tail = [asc(name), asc(contentEntries.id)];

  if (sort === undefined) {
    return rank === undefined ? tail : [desc(rank), ...tail];
  }

  const leading = {
    [ContentSort.Name]: [ordered(name)],
    [ContentSort.Level]: [sql`${ordered(contentEntries.level)} nulls last`],
    [ContentSort.Rarity]: [ordered(RARITY_ORDER)],
    [ContentSort.Kind]: [ordered(contentEntries.kind)],
  }[sort];

  return [...leading, ...tail];
}
