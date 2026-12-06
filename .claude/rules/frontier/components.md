---
paths:
  - 'libs/frontier/**'
  - 'apps/web/**'
  - 'apps/storybook/**'
  - 'libs/*/feature/**'
  - 'libs/*/ui/**'
  - '**/*.html'
  - '**/*.component.ts'
  - '**/*.routes.ts'
---

# frontier: components

## Components

- **Layout:** Primitives `fr-box`, `fr-grid`, `fr-stack`; composed `fr-shell` (use only it: its parts
  `header[fr-shell-header]` and `aside[fr-shell-panel]` are internal; it provides `HeaderCrumbs`, `ShellWidth` and the
  panel state, one per shell; `brand`, `badge`, `panelAvailable`, `panelLabel`; slots `frShellSearch`,
  `frShellActions`, `frShellPanel`, `frShellFooter`; one row: brand and badge,
  the page's breadcrumbs, search, menus; owns the skip link and the only `<main>`; the panel slot sits beside `<main>`
  from `lg`, stuck under the header at the end edge and scrolling inside itself, and is a bar stuck to the bottom edge
  below `lg`; while `panelAvailable` is set, a plain header button minimises and restores it, remembered in this
  browser; the docked `fr-drawer` sits inside the page, beside the panel, not under it), `fr-dropdown` (`label`,
  `icon` or `caption` or `custom` with `[frDropdownTrigger]`: a button that opens a non-modal panel of links and
  controls; closes on Escape, an outside press or a followed link; `fr-dropdown-group` (`label`, already translated)
  is a captioned `role=group` run of items inside its panel, no `label` for a plain run, and a group with no items is left
  out), `fr-page` composed of `fr-page-header` (`title`,
  `description`; slots `frPageActions`, `frPageTabs`; breadcrumbs come from the active route (`data.crumb`) and show
  in the shell header, pages never pass them), `fr-page-body`, `fr-surface` (a bare raised panel, padded by the
  `inset-panel` token unless `padding` says otherwise; no variants), `fr-card` (`heading`, `description`, `level`,
  `padding`; slots `frCardActions`, parts `fr-card-content`, `fr-card-footer`; no padding of its own, so each part
  pads from the one token and an `fr-divider` runs edge to edge; use it for any titled block, not a hand-built
  surface, stack and heading), `fr-section` (`anchor`, `heading`: a `<section>` region on a surface, padded like a
  bare `fr-surface`, labelled by its level 2 heading, which skip links focus; with a `frAsyncData` template it loads
  its own data, with `frAsyncPending` / `frAsyncError` / `frAsyncEmpty` / `frAsyncFilteredEmpty` slots, `filtered` and
  `(cleared)`); `fr-divider` (`tone` subtle/default/strong; a horizontal `<hr>`), `fr-table-toolbar` (`label`; layout
  only, owns its gaps and the gap to the table: slots `[frToolbarSearch]`, `[frToolbarFilters]` and `[frToolbarView]`
  (carry the `ToolbarFilters` / `ToolbarView` directives) and `[frToolbarCount]`, a polite live region; one row from
  `md`, below it Filters and Columns toggle buttons open their slot in place); `fr-box` also takes `shownFrom` /
  `hiddenFrom` (`sm|md|lg`), `revealed` and `grow`
- **Disclosure:** `fr-disclosure` (expand in place; `frDisclosureSummary` takes phrasing content only, nothing
  interactive)
- **Lists:** `fr-list` (`ordered` for `<ol>`, `markers` for bullets or numbers, `gap`) with `fr-list-item`;
  `fr-description-list` (`gap`, `columnsFrom`) with `fr-description-item [term]`
- **Text:** `fr-text` (`element="span|p|pre|code|kbd|abbr|q|em|strong"`, `expansion` for `abbr`), `fr-line-break` (a
  break that is content), `fr-glyph` (a rules symbol read out as its `label`), `fr-quote` (block quote,
  `attribution`), `fr-heading` (`[level]` 1-4 for the outline, `variant` for the look, `anchor` for an id that labels
  a region and takes focus from a skip link; see [Heading depth](#heading-depth)), `fr-badge` (`tone`
  neutral/accent/status, `variant` subtle/solid, `[icon]`), `fr-stat` (`label` caption over the projected value, in
  tabular figures)
- **Actions:** `fr-button` (`(pressed)`, `iconOnly` for a square icon button), `fr-async-button`, `fr-link` (`to`
  routes and marks the current page with `aria-current`, `exact` for a root link; `skipTo` moves focus to an id on the
  page; `href` external only, `external` for a URL from data), `fr-tabs` (`[(value)]`) holding `fr-tab-list` (`label`,
  `appearance`, `centered`, `orientation`, `rovingWrap`), `fr-tab` (`to`, `exact` for router mode; `value` for panel
  mode) and `fr-tab-panel` (`value`): router mode is a labelled `<nav>`-style list of router links, each section its
  own route, `aria-current="page"`, the routed section in a `router-outlet` after `fr-tabs`; panel mode switches what
  one page shows, a `role="tablist"` of `role="tab"` buttons each `aria-controls` its `role="tabpanel"` (give every
  tab a panel; its content in an `<ng-template frTabBody>` is built when the tab is first chosen, then kept); one
  Tab stop, arrow keys move focus, Enter or Space chooses, scrolls sideways on phone
- **Async:** `injectAsyncAction`, `fr-async-indicator`, `fr-async-region` (+ `frAsyncPending` / `frAsyncData` /
  `frAsyncError` / `frAsyncEmpty` / `frAsyncFilteredEmpty` slots; `filtered`, `(cleared)`), `fr-async-list` (`query`,
  `filtered`, `skeletonRows`, `(cleared)`; a `frAsyncItem` row template: item skeleton rows while pending, default
  empty and filtered-empty states with a Clear button), `fr-load-more` (next page of an infinite query in place:
  `frAsyncPending` rows, `frLoadMoreItem` on each item for focus)
- **Feedback:** `fr-alert` (inline, never a toast; the live region is always rendered, so where the layout allows put
  the `@if` for its text inside it, not around it; `[icon]`, `dismissible` with `(dismissed)`, and `fr-alert-title` /
  `fr-alert-description` parts for the block form), `fr-empty-state` (a list or search region with nothing:
  `fr-empty-state-media [icon]`, `fr-empty-state-header` holding `fr-empty-state-title` (text, not a heading) and
  `fr-empty-state-description`, projected action; never a bare muted line. A listbox's no-matches line stays plain
  text), `fr-meter` (current/max as a bar plus number: `label`, `value`, `max`; `low`/`high`/`optimum` set a status
  tone, accent without them; `variant="segmented"` for small counts), `fr-skeleton` (loading content)
- **Focus:** `[frRovingFocus]` (`horizontal|vertical|grid`, `rovingWrap`, `rovingColumns`) with `frRovingFocusItem`
  (`rovingSelected`, `rovingDisabled`): a dense group (segmented, chips, tabs, sheet rows) is one Tab stop; arrows,
  Home and End move inside it, RTL aware. Give the group a composite role (`toolbar`, `grid`, `listbox`);
  `fr-tab-list` in router mode is the exception, a `<nav>` of links. A component carrying `RovingFocusItem` as a host
  directive reports its selection with `followSelected`
- **Icons:** `fr-icon` (Lucide; `[icon]`, `size`, `tone`, `label`, `fitted`), `fr-action-icon` (`cost`, `upTo`,
  `label`: the action cost symbol)
- **Media:** `fr-image` (`alt` required, `decorative` for `alt=""`; `size`, `aspect`, `fit`; lazy, shimmers until
  loaded, `(failed)`), `fr-avatar` (`name`, optional `src`, `size`; initials when there is no image)
- **Locale:** `fr-date` (Temporal values only), `fr-distance` (`[feet]`: a rules distance in the viewer's unit and
  locale)
- **Controls:** Plain: `fr-text-input`, `fr-search-input` (`(searched)` debounced), `fr-text-area`, `fr-number-input`
  (bind `(entered)` for a number; `optional` makes empty a value, for an open bound; `clamp` pins typed numbers to
  `min`/`max`; `steppers` for touch), `fr-toggle-button` (on/off), `fr-toggle-group` (several filters, `[(value)]` a
  set of keys, up to 8), `fr-segmented` (2-3 options), `fr-select` (4+, `@angular/aria`); `fr-combobox` (`/data`: type
  to pick one of hundreds, `(searched)` out, `options` + `loading` in; `multi` with `[values]` picks several,
  `(loadMore)` + `hasMore` + `loadingMore` page the options); `fr-picker` (`/data`: pick a row of a table schema,
  opened in an `fr-modal` (a full-screen sheet on a phone) for two or more columns, inline for one, `presentation`
  overrides; `(searched)`, `(sorted)`, `(loadMore)` out, `rows`, `loading`, `loadingMore`, `hasMore` in)
- **Forms:** `fr-async-form`; `fr-field` around any control, with parts `fr-label`, `fr-field-hint`, `fr-field-error`;
  `fr-field-group` (owns the gap between fields) and `fr-field-set` (`legend`, already translated; `legendHidden`) for
  related fields under one name
- **Inline edit:** `InlineEdit<T>` controller + `fr-inline-field` with `frInlineEditor` on its control (the field's
  label and description reach the control through `FieldContext`), which shows the save status (Saving, Saved, Revert
  icon while the window is open)
- **Data (`/data`):** `fr-table` (TanStack Table; below its own `md` container size the rows are cards: the first
  visible column is the title, the next three are terms and the rest sit in a disclosure, from the same visible list),
  `fr-chart` (TanStack Charts), `fr-virtual-list` (TanStack Virtual) with `ng-template [frVirtualItem]` for its rows

### Heading depth

`fr-heading` has levels 1-4 and stays that way: content headings deeper than
4 are clamped to `h4`, not given `h5` or `h6`. Rich text headings are
relative: a document's level 1 sits one below the heading the text is under
(`pio-rich-text [headingLevel]`), and `pio-rich-prose` clamps the sum at 4.
An outline that needs more depth is a page that needs splitting.
