import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { officialPacks } from '@pioneer/rules/catalog/official-packs';
import { backfillEntryFacets, contentEntries } from '@pioneer/rules/infrastructure';
import type { ContentEntry } from '@pioneer/rules/rule-elements';
import {
  ContentKind,
  facetCounts,
  facetsFor,
  FacetType,
  filterEntries,
  RangeBound,
  SelectionKind,
} from '@pioneer/rules/sdk';
import type { FacetDefinition, FacetSelection, FacetValue, FilterState, RegisteredKind } from '@pioneer/rules/sdk';
import { FilterKind, FilterOperator, fixedClock } from '@pioneer/shared/kernel';
import type { FilterCondition } from '@pioneer/shared/kernel';
import { applyFacetFilters, facetValueCounts } from '@pioneer/shared/server';
import type { FacetColumn } from '@pioneer/shared/server';
import { createTestDatabase, testDatabaseUrl } from '@pioneer/shared/server/testing';
import type { TestDatabase } from '@pioneer/shared/server/testing';
import { and, inArray, isNull } from 'drizzle-orm';

import { seedOfficialContent } from './content';

/**
 * The server's filters and counts over `content_entries.facets` against the facet engine the browser used until now,
 * on the official content as the seed stores it: for the same filters the database must keep the entries
 * `filterEntries` keeps and count the values `facetCounts` counts. Skipped when TEST_DATABASE_URL is unset.
 */
const adminUrl = testDatabaseUrl();
const SEED_TIMEOUT = 300_000;

const LISTS: ReadonlyArray<ReadonlyArray<RegisteredKind>> = [
  [ContentKind.Feat],
  [ContentKind.Spell],
  [ContentKind.Action],
  [ContentKind.Creature],
  [ContentKind.Weapon, ContentKind.Armor, ContentKind.Equipment, ContentKind.Consumable],
];

/** How many of a facet's most common values the scenarios pick from. */
const COMMON_VALUES = 3;

/** How many scenarios are counted; each counts every facet of the list. */
const COUNTED_SCENARIOS = 12;

interface Scenario {
  readonly name: string;
  readonly state: FilterState;
}

function kindsOf(facets: ReadonlyArray<FacetDefinition>): FacetColumn['kinds'] {
  return Object.fromEntries(
    facets.map(({ id, type }) => [id, type === FacetType.Range ? FilterKind.Number : FilterKind.Set]),
  );
}

/** The chips a selection means, as the browser's filter bar writes them. */
function conditionsOf(property: string, selection: FacetSelection): ReadonlyArray<FilterCondition> {
  if (selection.kind === SelectionKind.Range) {
    const values = [String(selection.min ?? ''), String(selection.max ?? '')];

    return [{ property, operator: FilterOperator.Between, values }];
  }

  const include: Array<FilterCondition> = [];

  if (selection.include.length > 0) {
    include.push({ property, operator: FilterOperator.IsAnyOf, values: [...selection.include] });
  }

  const exclude = selection.exclude.map((value) => ({ property, operator: FilterOperator.IsNot, values: [value] }));

  return [...include, ...exclude];
}

function stateConditions(state: FilterState): ReadonlyArray<FilterCondition> {
  return [...state].flatMap(([property, selection]) => conditionsOf(property, selection));
}

function picks(facet: FacetDefinition, selection: FacetSelection, name: string): Scenario {
  return { name: `${facet.id} ${name}`, state: new Map([[facet.id, selection]]) };
}

function bounded(min: RangeBound | undefined, max: RangeBound | undefined): FacetSelection {
  return { kind: SelectionKind.Range, min, max };
}

function chosen(include: ReadonlyArray<FacetValue>, exclude: ReadonlyArray<FacetValue>): FacetSelection {
  return { kind: SelectionKind.Values, include, exclude };
}

function rangeScenarios(
  facet: FacetDefinition,
  counted: ReadonlyArray<{ readonly value: FacetValue }>,
): ReadonlyArray<Scenario> {
  const numbers = counted.map(({ value }) => Number(value));
  const middle = RangeBound.parse(Math.round((Math.min(...numbers) + Math.max(...numbers)) / 2));

  return [
    picks(facet, bounded(undefined, middle), `up to ${middle}`),
    picks(facet, bounded(middle, undefined), `from ${middle}`),
    picks(facet, bounded(middle, middle), `is ${middle}`),
  ];
}

function setScenarios(facet: FacetDefinition, common: ReadonlyArray<FacetValue>): ReadonlyArray<Scenario> {
  const [first, second] = common;

  if (first === undefined) {
    return [];
  }

  const scenarios = [
    picks(facet, chosen([first], []), `is ${first}`),
    picks(facet, chosen(common, []), `is any of ${common.join(', ')}`),
    picks(facet, chosen([], [first]), `is not ${first}`),
  ];

  if (second !== undefined) {
    scenarios.push(picks(facet, chosen([first], [second]), `is ${first}, is not ${second}`));
  }

  return scenarios;
}

/** Picks, exclusions and bounds taken from the values the content really has, so every facet is exercised. */
function scenariosFor(
  entries: ReadonlyArray<ContentEntry>,
  facets: ReadonlyArray<FacetDefinition>,
): ReadonlyArray<Scenario> {
  return facetCounts(entries, facets, new Map()).flatMap(({ facet, values: counted }) => {
    const common = counted.slice(0, COMMON_VALUES).map(({ value }) => value);

    return facet.type === FacetType.Range && counted.length > 0
      ? rangeScenarios(facet, counted)
      : setScenarios(facet, common);
  });
}

describe.skipIf(adminUrl === undefined)('content facets in postgres', () => {
  let database: TestDatabase | undefined = undefined;
  let official: ReadonlyArray<ContentEntry> = [];

  const db = (): TestDatabase['db'] => {
    if (database === undefined) {
      throw new Error('The database is not created yet');
    }

    return database.db;
  };

  const officialEntries = (): ReadonlyArray<ContentEntry> => official;

  beforeAll(async () => {
    database = await createTestDatabase(adminUrl ?? '');
    await seedOfficialContent(database.db, fixedClock('2026-10-10T10:00:00Z'), () => undefined);
    const packs = await Promise.all(officialPacks.map(async (pack) => pack.load()));
    official = packs.flatMap(({ entries }) => entries);
  }, SEED_TIMEOUT);

  afterAll(async () => {
    await database?.drop();
  });

  test('a second backfill has nothing to fix', async () => {
    expect(await backfillEntryFacets(db())).toBe(0);
  });

  describe.each(LISTS.map((kinds) => ({ kinds, name: kinds.join(' + ') })))('$name', ({ kinds }) => {
    const facets = facetsFor(kinds);
    const column: FacetColumn = { column: contentEntries.facets, kinds: kindsOf(facets) };
    const scope = and(inArray(contentEntries.kind, [...kinds]), isNull(contentEntries.archivedAt));

    const listed = (): ReadonlyArray<ContentEntry> =>
      officialEntries().filter((entry) => kinds.some((kind) => kind === entry.kind));

    test('keeps the entries the engine keeps', async () => {
      const scenarios = scenariosFor(listed(), facets);

      expect(listed().length).toBeGreaterThan(0);

      const found = await Promise.all(
        scenarios.map(async ({ name, state }) => {
          const where = and(scope, applyFacetFilters(stateConditions(state), column));
          const rows = await db().select({ id: contentEntries.id }).from(contentEntries).where(where);

          return { name, ids: rows.map(({ id }) => String(id)).toSorted((left, right) => left.localeCompare(right)) };
        }),
      );

      const expected = scenarios.map(({ name, state }) => ({
        name,
        ids: filterEntries(listed(), facets, state)
          .map(({ id }) => String(id))
          .toSorted((left, right) => left.localeCompare(right)),
      }));

      expect(found).toStrictEqual(expected);
    });

    test('counts the values the engine counts', async () => {
      const scenarios = scenariosFor(listed(), facets).slice(0, COUNTED_SCENARIOS);

      const asked = scenarios.flatMap(({ name, state }) =>
        facetCounts(listed(), facets, state).map(({ facet, values }) => ({
          name,
          property: facet.id,
          conditions: stateConditions(state),
          expected: new Map(
            values.filter(({ count }) => count > 0).map(({ value, count }) => [String(value), Number(count)]),
          ),
        })),
      );

      const results = await Promise.all(
        asked.map(async ({ name, property, conditions, expected }) => {
          const page = await facetValueCounts(
            db(),
            { table: contentEntries, facets: column, scope },
            { property, conditions, page: 1 },
          );

          return {
            seen: {
              name,
              property,
              total: page.total,
              counts: page.items.map(({ value, count }) => ({ value, count })),
            },
            wanted: {
              name,
              property,
              total: expected.size,
              counts: page.items.map(({ value }) => ({ value, count: expected.get(value) ?? -1 })),
            },
          };
        }),
      );

      expect(results.map(({ seen }) => seen)).toStrictEqual(results.map(({ wanted }) => wanted));
    });
  });
});
