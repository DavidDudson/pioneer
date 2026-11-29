---
paths:
  - 'apps/web/**'
  - 'libs/*/feature/**'
  - 'libs/frontier/**'
  - 'libs/*/ui/**'
  - '**/*.html'
  - '**/*.component.ts'
  - '**/*.routes.ts'
---

# frontier: table views, breadcrumbs, inline editing

## Table view in the URL

A table's view (sorting, hidden columns, filters, search, page size) can live in the page's query string, so a link
reopens it identical. Keys and rules are fixed in ADR-0068; the `@pioneer/frontier/data` pieces:

- Give each column that may appear in a shared view a short stable `code` in the schema: `addText({ id: 'level',
code: 'lvl', … })`. `tableViewColumns(columns)` turns the built columns into the codec's `TableViewSchema`.
- `TableViewStore`, the token the app provides to keep views on the account, is exported from `@pioneer/frontier`, not
  `/data`: the app shell provides it, and importing from `/data` there puts TanStack Table in the initial bundle.
- `encodeTableView` / `decodeTableView` are the pure codec. Keys: `s` sort, `f` facets, `c` columns, `n` page size, `q`
  search. Defaults are omitted and malformed parts are dropped.
- `injectTableView({ schema, facets })` holds the view in the route and gives signals and setters. Bind one way with the
  matching output: `[sorting]="view.sorting()" (sortingChange)="view.setSorting($event)"` on `fr-table`, and
  `[value]="view.filters()" (valueChange)="view.setFilters($event)"` on `fr-filter-bar`. `setSearch` replaces the
  history entry, so wire a search box to it; the rest push.
- `f` is opaque here. The page passes a `FacetTextCodec` that maps the bar's conditions to its own facet codec; frontier
  never imports `rules/*`, and there is no second encoding of the filters.

## Breadcrumbs from the route

`fr-page-header` works out the trail of the active route and shows it in the `fr-shell` header (through
`HeaderCrumbs`), not on the page; a page never passes items. Each route sets
`data: { [CRUMB]: crumb }` (`CRUMB` and `Crumb` from `@pioneer/frontier`):

- A string is a message key, translated when the trail shows.
- A function `(route) => Signal<string | undefined>` runs once per header in its injection context, so it can inject
  the route's store or a query. It returns the translated name, or `undefined` while it loads, which shows a skeleton.
  The page renders at once; there are no resolvers.
- Routes follow `{category}/{pluralThing}/{id}`: Content Browser / Spells / Fireball, Characters / Briar Rose /
  Encounter. A collection that is its own category (`characters`) has no plural segment. A sheet tab is a child route
  below the id, so it is in the URL and is the last crumb.
- A step with no page of its own redirects to the list (`/content/feat` opens the browser on feats). One step alone
  shows no trail.

## Inline editing

Each editable value gets its own `InlineEdit<T>`: its own loading skeleton,
saving status, saved tick, validation (pass the shared Zod schema) and
error/conflict state. Saves are one PATCH per field with the aggregate's
`expectedVersion`; a 409 shows a conflict instead of overwriting.

**There are no save or cancel buttons.** Values save themselves:

1. Tap the value: the read view becomes the control, focused.
2. Typing saves 600ms after the last change (`SAVE_DEBOUNCE`). Enter, a
   select pick, or blur saves at once. Invalid drafts never save; the
   schema's message shows inline.
3. "Saving" while saving (`pending`), then "Saved" with a tick (`success`) and a **Revert** icon button for 5s
   (`REVERT_WINDOW`). Revert restores the value from before the edit
   session and saves it. Revert is a visible icon button, not hover-only.
4. Blur, or 5s untouched after a save, returns to the read view. Revert
   stays available in the read view until its window ends.
5. Escape drops an unsaved change and closes; saved changes stay.

One save runs at a time per field; a change made meanwhile saves after it.
A new server value never overwrites unsaved typing. Put `frInlineEditor` on the control inside `fr-inline-field`: it
shows the draft, sends changes to `x.change`, Enter or a pick to `x.flushSoon` and Escape to `x.cancel`, and the field
gives the control its label and description, so there is no `ariaLabel` to repeat. A component with a `value` model,
`committed` and `cancelled` opts in with `provideInlineEditable(() => Self)` in its `providers`. An editor of several
parts marks its frame `frInlineEditorFrame` and puts `frInlineEditor` on the control inside it.
