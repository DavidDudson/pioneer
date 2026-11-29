# 0090. Content facet values are stored with each entry

- Status: Proposed
- Date: 2026-11-29

## Context

The content browser filtered and counted in the browser, over bundles it had loaded whole (content-model.md,
"Filters"). That was instant and worked offline, but every kind's list had to be downloaded to show a page of it, and
the work could not use the database's indexes. Offline browsing is no longer a goal, and the epic "Chip filter bar,
filter codec and server filter contract" (#2276) moves list filtering to the server.

Of the 32 content facets, three read an envelope column (`level`, `rarity`, `traits`), two read a path in `data`, and
27 are TypeScript `derive` functions (spell range bands, prices in copper, Bulk in tenths, feat category, whether a
creature's role...). Porting 27 derivations to SQL would give two sources of truth that drift.

Alternatives:

- **Port the derivations to SQL** (generated columns or views). One query language, but two implementations of every
  facet, and equipment units (ADR-0027) and banded ranges are awkward in SQL.
- **A row per entry, facet and value** in a side table. Easy to count, but every public table is audited, so a full
  re-seed would write hundreds of thousands of audit rows.
- **Keep filtering in the browser** and page only the rows. Leaves the counts and the bundles where they are.

## Decision

- Each entry stores what it gives every facet of its kind in `content_entries.facets` (jsonb), made by `entryFacets` in
  `rules/sdk` from the same `facetValues` the engine filters with: `{"traits":["fire"],"level":[3],"rarity":["common"]}`.
  A range facet's values are numbers, the unknown value is the text `_unknown`, and a facet with no values has no key.
- Whoever writes an entry writes its facets (`contentEntryRow`: the seed, homebrew entries). `pioneer-api migrate` then
  brings any stored facets that differ from what `entryFacets` makes up to date, so an existing row, or a change to a
  facet's definition, needs no migration of its own.
- The column is a plain jsonb column with a GIN `jsonb_path_ops` index, so containment (`@>`) serves picks and
  exclusions. The driver writes a plain jsonb column as a JSON string, which `@>` cannot read, so the column is
  written from text (`facetsJson` in `content.table.ts`).
- `applyFacetFilters` and `facetValueCounts` (`shared/server`) filter and count over such a column. They keep what
  `filterEntries` and `facetCounts` keep: values of one property combine with OR (several `is` chips are one pick),
  properties with AND, an exclusion keeps an entry with no value, a bound drops an unknown one, and a property's own
  picks are left out of its counts but its exclusions stay. `content-facets.db.test.ts` checks this against the engine
  on the official content.
- A facet that depends on the viewer, not on the entry (`prerequisites-met`), is not stored and stays in the client.

## Consequences

- Filtering and counting are one query, and an index serves the common picks. Range filters read the numbers by
  jsonb path and scan the kind's rows.
- Changing a facet's definition changes stored facets on the next migrate, and rewrites those rows (audited like any
  update of an entry).
- Filter numbers on the content list's wire are 32-bit (`INTEGER_BOUNDS`), not the smallint other lists use, since a
  price in copper pieces exceeds a smallint. The list is `GET /content/entries` and its counts `GET /content/facets`
  (`ContentListContract`), public for official content and `private` when the request names homebrew packs.
