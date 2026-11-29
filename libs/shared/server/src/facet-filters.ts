import { FACET_PAGE_SIZE, FilterKind, FilterOperator } from '@pioneer/shared/kernel';
import type { FacetPage, FilterCondition } from '@pioneer/shared/kernel';
import { and, asc, count, countDistinct, desc, ilike, not, or, sql } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';

import { escapeLike } from './escape-like';
import type { Executor } from './executor';

/** The value a facet gives an entry that has none, which no range bound matches. */
const UNKNOWN_VALUE = '_unknown';

/**
 * A `jsonb` column holding what each entry gives each property: `{"traits":["fire","evil"],"level":[3]}`. A set or
 * flag property's values are text, a number property's are numbers, and a property with no values has no key.
 */
export interface FacetColumn {
  readonly column: PgColumn;
  /** The kind of each property in the column, which decides how a condition's text is read. */
  readonly kinds: Readonly<Record<string, FilterKind>>;
}

/** One property of the column, with the kind that decides how its values are read. */
interface Target {
  readonly column: PgColumn;
  readonly property: string;
  readonly kind: FilterKind;
}

function targetOf({ column, kinds }: FacetColumn, property: string): Target {
  // Own keys only: `constructor` or `toString` are on every object, and are no facet.
  const kind = Object.hasOwn(kinds, property) ? kinds[property] : undefined;

  if (kind === undefined) {
    throw new Error(`No facet column is mapped for the filter property ${property}`);
  }

  return { column, property, kind };
}

/** Whether the entry has `value` for the property: one containment test, which the GIN index serves. */
function has({ column, property, kind }: Target, value: string): SQL {
  // `_unknown` is stored as text even in a number facet, so only a value that reads as a number is one.
  const read = kind === FilterKind.Number && !Number.isNaN(Number(value)) ? Number(value) : value;

  return sql`${column} @> ${JSON.stringify({ [property]: [read] })}::text::jsonb`;
}

/** What a number of the property must lie between; an end left out is open. */
interface Bounds {
  readonly min: number | undefined;
  readonly max: number | undefined;
  readonly exclusive: boolean;
}

/** Whether a number of the property falls in `bounds`; a text value, as `_unknown` is, never does. */
function within({ column, property }: Target, { min, max, exclusive }: Bounds): SQL | undefined {
  const tests: Array<string> = [];
  const vars: Record<string, number> = {};

  if (min !== undefined) {
    tests.push(`@ ${exclusive ? '>' : '>='} $min`);
    vars['min'] = min;
  }

  if (max !== undefined) {
    tests.push(`@ ${exclusive ? '<' : '<='} $max`);
    vars['max'] = max;
  }

  if (tests.length === 0) {
    return undefined;
  }

  const path = `$.${JSON.stringify(property)}[*] ? (${tests.join(' && ')})`;

  return sql`jsonb_path_exists(${column}, ${path}::jsonpath, ${JSON.stringify(vars)}::text::jsonb)`;
}

function bound(text: string | undefined): number | undefined {
  return text === undefined || text === '' ? undefined : Number(text);
}

type Pick = (target: Target, values: ReadonlyArray<string>) => SQL | undefined;

const open = (min: number | undefined, max: number | undefined, exclusive: boolean): Bounds => ({
  min,
  max,
  exclusive,
});

/** The conditions that narrow to values or bounds. An `isNot` is not one of them: it takes a value out. */
const PICKS: Readonly<Partial<Record<FilterOperator, Pick>>> = {
  [FilterOperator.Is]: (target, values) => or(...values.map((value) => has(target, value))),
  [FilterOperator.IsAnyOf]: (target, values) => or(...values.map((value) => has(target, value))),
  [FilterOperator.Gt]: (target, [first]) => within(target, open(bound(first), undefined, true)),
  [FilterOperator.Gte]: (target, [first]) => within(target, open(bound(first), undefined, false)),
  [FilterOperator.Lt]: (target, [first]) => within(target, open(undefined, bound(first), true)),
  [FilterOperator.Lte]: (target, [first]) => within(target, open(undefined, bound(first), false)),
  [FilterOperator.Between]: (target, [first, second]) => within(target, open(bound(first), bound(second), false)),
};

function isValuePick({ operator }: FilterCondition): boolean {
  return operator === FilterOperator.Is || operator === FilterOperator.IsAnyOf;
}

function pickOf(target: Target, condition: FilterCondition): SQL | undefined {
  const pick = PICKS[condition.operator];

  if (pick === undefined) {
    throw new Error(`The filter operator ${condition.operator} does not apply to a facet`);
  }

  return pick(target, condition.values);
}

/**
 * The SQL for the conditions on one property. Several that pick values (`is`, `isAnyOf`) are one pick, any of them
 * (OR), as the facet engine does; an `isNot` takes its value out whatever else is picked; bounds must all hold.
 */
function onProperty(target: Target, conditions: ReadonlyArray<FilterCondition>): SQL | undefined {
  const picks = conditions.filter((condition) => isValuePick(condition));
  const others = conditions.filter((condition) => !isValuePick(condition));

  const excluded = others.flatMap(({ operator, values }) =>
    operator === FilterOperator.IsNot ? [not(has(target, values[0] ?? ''))] : [],
  );

  const bounded = others.flatMap((condition) =>
    condition.operator === FilterOperator.IsNot ? [] : [pickOf(target, condition)],
  );

  return and(or(...picks.map((condition) => pickOf(target, condition))), ...bounded, ...excluded);
}

/**
 * The SQL for `conditions` over `facets`, combined with AND across properties and `undefined` when there are none. Matches what
 * `filterEntries` keeps for the same facets: an entry with no value for a property is kept by an exclusion of it and
 * dropped by a pick or a bound; a bound drops an entry whose value is unknown.
 */
export function applyFacetFilters(conditions: ReadonlyArray<FilterCondition>, facets: FacetColumn): SQL | undefined {
  const properties = [...new Set(conditions.map(({ property }) => property))];

  return and(
    ...properties.map((property) =>
      onProperty(
        targetOf(facets, property),
        conditions.filter((condition) => condition.property === property),
      ),
    ),
  );
}

/** What a count of one property's values is over. */
interface FacetValueSource {
  readonly table: PgTable;
  readonly facets: FacetColumn;
  /** Narrows the rows beyond the filters: the kinds and packs listed, and the live entries. */
  readonly scope: SQL | undefined;
}

/** What narrows the values counted: the property, the list's filters, text to find in the values, and the page. */
interface FacetValueQuery {
  readonly property: string;
  readonly conditions: ReadonlyArray<FilterCondition>;
  readonly search?: string | undefined;
  readonly page: number;
}

/**
 * One page of the values `property` takes among the entries the filters keep, each with the entries that have it. The
 * property's own picks are left out, so choosing a value does not hide the others, but its exclusions stay: an entry
 * with an excluded value is not counted, as in the facet engine. A number property lists in number order and without
 * its unknown value; the others by count, most first, then by value, so pages are stable.
 */
export async function facetValueCounts(
  db: Executor,
  source: FacetValueSource,
  query: FacetValueQuery,
): Promise<FacetPage> {
  const { table, facets, scope } = source;
  const { property, conditions, search, page } = query;
  const { column, kind } = targetOf(facets, property);

  const rest = conditions.filter(
    (condition) => condition.property !== property || condition.operator === FilterOperator.IsNot,
  );

  const rows = db
    .select({ value: sql<string>`jsonb_array_elements_text(${column} -> ${property})`.as('value') })
    .from(table)
    .where(and(scope, applyFacetFilters(rest, facets)))
    .as('rows');

  const value = sql<string>`${rows.value}`;
  const numeric = kind === FilterKind.Number;

  const matching = and(
    numeric ? sql`${value} <> ${UNKNOWN_VALUE}` : undefined,
    search === undefined ? undefined : ilike(value, `%${escapeLike(search)}%`),
  );

  const order = numeric ? [asc(sql`${value}::numeric`)] : [desc(count()), asc(value)];

  const [items, [counted]] = await Promise.all([
    db
      .select({ value, count: count() })
      .from(rows)
      .where(matching)
      .groupBy(value)
      .orderBy(...order)
      .limit(FACET_PAGE_SIZE)
      .offset((page - 1) * FACET_PAGE_SIZE),
    db
      .select({ total: countDistinct(value) })
      .from(rows)
      .where(matching),
  ]);

  return { items, total: counted?.total ?? 0, page, pageSize: FACET_PAGE_SIZE };
}
