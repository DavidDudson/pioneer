import { CONTENT_FILTER_PROPERTIES, ContentSort } from '@pioneer/rules/rule-elements';
import type { ContentEntry, ContentFacetQuery, ContentListPage, ContentListQuery } from '@pioneer/rules/rule-elements';
import { entryFacets, SearchTotal } from '@pioneer/rules/sdk';
import type { SearchText } from '@pioneer/rules/sdk';
import {
  conditionHolds,
  FACET_PAGE_SIZE,
  FilterKind,
  FilterOperator,
  otherConditions,
  SortDirection,
} from '@pioneer/shared/kernel';
import type { FacetPage, FilterCondition } from '@pioneer/shared/kernel';
import * as z from 'zod';

/**
 * The content list and its facet counts worked out in memory, for the test delivery: the same answers the database
 * gives over the stored facets, without a database. Where it and the server differ, the db tests are right.
 */

const UNKNOWN = '_unknown';

const JsonObject = z.record(z.string(), z.json());

/** Every string under a `text` key in `value`: the words of a rich text description. */
function textsOf(value: z.core.util.JSONType): ReadonlyArray<string> {
  if (Array.isArray(value)) {
    return value.flatMap((item) => textsOf(item));
  }

  const object = JsonObject.safeParse(value);

  if (!object.success) {
    return [];
  }

  return Object.entries(object.data).flatMap(([key, item]) => {
    const text = z.string().safeParse(item);

    return key === 'text' && text.success ? [text.data] : textsOf(item);
  });
}

/** Whether every word of `query` is in the entry's name or description: a stand-in for the server's full-text search. */
export function matches({ name, description }: ContentEntry, query: SearchText): boolean {
  const haystack = [name, ...textsOf(z.json().parse(description))].join(' ').toLowerCase();

  return query
    .toLowerCase()
    .split(/\s+/u)
    .every((word) => haystack.includes(word));
}

const isPick = ({ operator }: FilterCondition): boolean =>
  operator === FilterOperator.Is || operator === FilterOperator.IsAnyOf;

const isExclusion = ({ operator }: FilterCondition): boolean => operator === FilterOperator.IsNot;

/** Whether the values an entry has for one property satisfy that property's conditions. */
function holdsOn(
  property: string,
  values: ReadonlyArray<string | number>,
  conditions: ReadonlyArray<FilterCondition>,
): boolean {
  const kind = CONTENT_FILTER_PROPERTIES[property] ?? FilterKind.Set;
  const holds = (condition: FilterCondition, value: string | number): boolean => conditionHolds(kind, condition, value);
  const picks = conditions.filter((condition) => isPick(condition));
  const bounds = conditions.filter((condition) => !isPick(condition) && !isExclusion(condition));
  const exclusions = conditions.filter((condition) => isExclusion(condition));

  return (
    (picks.length === 0 || picks.some((pick) => values.some((value) => holds(pick, value)))) &&
    bounds.every((bound) => values.some((value) => value !== UNKNOWN && holds(bound, value))) &&
    exclusions.every((exclusion) => values.every((value) => holds(exclusion, value)))
  );
}

/** Whether the entry's stored facet values satisfy the conditions: OR within a property, AND across. */
function keptBy(entry: ContentEntry, conditions: ReadonlyArray<FilterCondition>): boolean {
  const stored = new Map<string, ReadonlyArray<string | number>>(Object.entries(entryFacets(entry)));
  const properties = [...new Set(conditions.map(({ property }) => property))];

  return properties.every((property) =>
    holdsOn(
      property,
      stored.get(property) ?? [],
      conditions.filter((condition) => condition.property === property),
    ),
  );
}

interface Scope {
  readonly kinds: ContentListQuery['kinds'];
  readonly query?: ContentListQuery['query'];
  readonly filters: ReadonlyArray<FilterCondition>;
}

function inScope(entries: ReadonlyArray<ContentEntry>, { kinds, query, filters }: Scope): ReadonlyArray<ContentEntry> {
  return entries.filter(
    (entry) =>
      (kinds.length === 0 || kinds.includes(entry.kind)) &&
      (query === undefined || matches(entry, query)) &&
      keptBy(entry, filters),
  );
}

function levelOf(entry: ContentEntry): number {
  return ('level' in entry ? entry.level : undefined) ?? -1;
}

const byName = (left: ContentEntry, right: ContentEntry): number => left.name.localeCompare(right.name);

/** The order `query` asks for, the entry's name settling a tie; by name when it asks for none. */
function ordered(
  entries: ReadonlyArray<ContentEntry>,
  { sort, direction }: ContentListQuery,
): ReadonlyArray<ContentEntry> {
  const compare = (left: ContentEntry, right: ContentEntry): number => {
    if (sort === ContentSort.Level) {
      return levelOf(left) - levelOf(right) || byName(left, right);
    }

    if (sort === ContentSort.Kind) {
      return left.kind.localeCompare(right.kind) || byName(left, right);
    }

    if (sort === ContentSort.Rarity) {
      return left.rarity.localeCompare(right.rarity) || byName(left, right);
    }

    return byName(left, right);
  };

  return entries.toSorted((left, right) =>
    direction === SortDirection.Desc ? compare(right, left) : compare(left, right),
  );
}

/** A page of the entries `query` keeps, in the order it asks for. */
export function listPage(entries: ReadonlyArray<ContentEntry>, query: ContentListQuery): ContentListPage {
  const named = ordered(inScope(entries, query), query);

  return {
    entries: named.slice(query.offset, query.offset + query.limit),
    total: SearchTotal.parse(named.length),
  };
}

/** A page of the values of a property among the entries `query` keeps, its own picks left out, most common first. */
export function facetPage(entries: ReadonlyArray<ContentEntry>, query: ContentFacetQuery): FacetPage {
  const { property, search, page } = query;
  const counts = new Map<string, number>();

  for (const entry of inScope(entries, { ...query, filters: otherConditions(query.filters, property) })) {
    const values = new Map(Object.entries(entryFacets(entry))).get(property) ?? [];

    for (const value of values) {
      counts.set(String(value), (counts.get(String(value)) ?? 0) + 1);
    }
  }

  const items = [...counts]
    .flatMap(([value, count]) =>
      search === undefined || value.includes(search.toLowerCase()) ? [{ value, count }] : [],
    )
    .toSorted((left, right) => right.count - left.count || left.value.localeCompare(right.value));

  const start = (page - 1) * FACET_PAGE_SIZE;

  return { items: items.slice(start, start + FACET_PAGE_SIZE), total: items.length, page, pageSize: FACET_PAGE_SIZE };
}
