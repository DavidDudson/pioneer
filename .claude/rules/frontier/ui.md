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

# frontier: UI rules

frontier is Pioneer's design system and the **only** place Tailwind exists.
This file and `components.md` cover every template; the other frontier rules are in `build.md`, `theme.md`,
`routes.md` and `storybook.md`.

## Rules

- **frontier knows no Pioneer schemas** (ADR-0028). It never imports
  `rules/*` or a domain library. A component that renders content, a
  source reference or engine output is a presentational component in a
  `ui` library (`libs/rules/ui`), built from frontier components, with its
  story in that library's Storybook.
- **Apps and features never style.** Outside `libs/frontier`, templates may
  not use `class`, `[class]`, `[ngClass]`, `style`, `[style]` or `[ngStyle]`,
  and components may not have `styleUrl`/`styles`. Lint enforces it. If a
  layout can't be built from frontier components, add a component or an
  input to frontier.
- **No raw HTML outside frontier.** Feature and app templates contain only
  components: `fr-*`, `pio-*`, and `ng-container` / `ng-template` /
  `ng-content` / `router-outlet`. No `<div>`, `<p>`, `<h2>`, `<button>`,
  `<input>`, `<a>`, `<form>`: use `fr-stack`, `fr-text element="p"`,
  `fr-heading`, `fr-button`, `fr-text-input`, `fr-link`, `fr-async-form`
  (`pioneer/no-native-elements`).
- **A trait is a `pio-trait-chip`, never a bare badge.** A template that binds a trait (`trait`, `traits`, or a name
  ending in `Trait`) to `fr-badge` fails (`pioneer/no-bare-trait-badge`); templates have no types, so the
  rule reads the binding's name. Filter options and a trait named in a sentence are not chips.
- **Figures are tabular and lining.** Table cells, meters, description-list values and `minWidth` text set them by
  default; `fr-text` takes `numeric` for the rest. A feature `fr-text` that shows one name from `modifier`, `bonus`,
  `total`, `dc`, `ac`, `score`, `count` or `bulk` without `numeric` fails (`pioneer/numeric-figures`); templates
  have no types, so the rule reads the binding's name.
- **Words follow the [voice and tone guide](../../../docs/voice-and-tone.md).** Sentence case, verb-first buttons, errors
  that say what happened and what to do next, empty states that say why and offer the next step, rules terms in their
  official casing, "archived" for user content and never "deleted". It governs every value in an `en` bundle.
- **Icons are Lucide, through `fr-icon`.** Pass the icon class
  (`import { Check } from 'lucide'`, `[icon]="Check"`), never
  a name string, so unused icons tree-shake. Only `fr-icon` imports
  `@lucide/angular` (its renderer); the `lucide` package's icons are plain
  data, where each `@lucide/angular` icon is a component with its own copy of
  the template. No other icon sets, no unicode
  glyphs (`✓`, `▲`) and no hand-drawn SVG, bar the action symbols below. Lines are always 1px at every
  size (`nonScalingStroke`); there is no stroke-width input. Size is a token
  (`sm|md|lg`: 12, 16 and 24px), colour follows the text unless `tone` is set.
  Checked against the default faces (Atkinson Hyperlegible Next for UI, Crimson Pro for text) and the `readable`
  choice, not against the Lexend or OpenDyslexic choices, at the default 16px root: Lucide's 2-unit stroke on its
  24-unit grid is 1px at `sm`, so the fixed 1px line is the icon's natural weight there, and `md` and `lg` keep the
  1px line, which reads lighter against the larger glyph. The stroke stays 1px and `sm` stays 12px (story
  `Icons/Icon` `AgainstText`). Revisit it against the heavier faces if they show the icons looking thin. `fitted`
  fills its container instead of taking a size (the character avatar's ring, a filled band). Icons are decorative
  unless given a `label`; an icon-only button labels the button.
  A rules symbol with no Lucide icon is text, not an icon: `fr-glyph` shows
  it hidden from screen readers and reads out its `label`. The one exception
  is the PF2e action cost: `fr-action-icon` (`cost`, `upTo`, `label`) draws
  Pioneer's own diamonds, reaction arrow and "to" rule (`icon/action-glyphs.ts`)
  by handing custom icon data to `fr-icon`, so `<svg>` stays in `fr-icon`.
- **Format through `LocaleFormat`.** Numbers, lists, distances and sorting use
  the active UI locale (`fr-date` and `fr-distance` already do). Never call
  `toLocaleString()` or `Intl` with the browser default. Format inside a
  `computed` so a locale switch re-renders. Rules distances are feet; show
  them with `fr-distance`, which honours the feet/metres preference.
- **Entry points.** `@pioneer/frontier` is everything the shell and forms
  need. `@pioneer/frontier/data` (Table, Chart, VirtualList, Combobox, FilterBar) is
  separate so their TanStack libraries load only on routes that use them: the
  Angular builder can't tree-shake unused barrel exports out of app sources.

## Interaction rules

Pioneer never interrupts the user. Lint enforces each rule
(`pioneer/no-interruptions` in templates, `pioneer/no-full-page-load`,
`pioneer/no-route-resolvers` and restricted imports/globals in TypeScript).

1. **No toasts.** Feedback appears inline, next to what caused it: a field's
   error under the field, a save's tick beside the value (`InlineEdit<T>`), a
   region's load failure in place of that region. No snackbars, no toast
   libraries, no `role="status"` popups floating over the page. The one exception
   is the roll result toast (`pio-roll-toast`, built on `fr-toast`, ADR-0074).
2. **No modals**, with two exceptions: `fr-drawer` below the `lg` container size is a full-screen `<dialog>`
   (ADR-0065; docked it is an `<aside>`), and `fr-modal` is a small `<dialog>` for a short task a page asks for
   by name (the
   sheet's Hit Point controls). Everywhere else, no `<dialog>`, `role="dialog|alertdialog"`, CDK or
   Material dialogs, bottom sheets, or `alert`/`confirm`/`prompt`. Show the
   content inline (expand in place with `fr-disclosure`, inline edit), in the docked `fr-drawer`, or give it
   its own route. Secondary content prefers the drawer: it sits beside the page and pushes the content
   aside, never over it, and it does not trap focus (ADR-0065), except on narrow screens, where it is the exception above.
   An `fr-dropdown` menu is allowed for a short list of choices that ends in one pick (a menu of links, `fr-filter-bar`'s
   property menu and a filter chip's operator menu); a value editor, which can take several changes, is never in one
   and stays inline. A `popover`, tooltip or hover card is allowed
   for a transient, non-blocking description only: nothing in it is acted on. See rule 4 for when a
   confirmation is allowed at all.
3. **No full page loads. Always partial load + skeleton.**
   - Navigate with `routerLink` / `Router`. No internal `href`, no
     `location.reload|assign|replace`, no assigning `location`.
   - No route resolvers: the page renders immediately and each region fetches
     its own data.
   - Every region that waits on data shows `fr-skeleton` shaped like the
     content it replaces, not a spinner and not a blank page. `fr-page-header`
     shows a title skeleton while `title` is `undefined`.
   - After a change, refresh only the region that changed; never reload the
     page or the whole list to show one updated value.
   - There is no spinner. Action progress shows on the control's border
     (`status-border`): a button's or input's `status`.
4. **Avoid confirmations.** Act on the first press and make the action
   reversible instead: inline edit's Revert, an undo next to what changed, a
   restorable archive in place of a delete. Ask only before an action that is
   both destructive and irreversible (revoking an invite link, removing a party member), and then
   inline: a second press on the same button, never a modal. `fr-async-button`'s
   `confirmLabel` does this.

## Data entry

Preferences, not lint rules: follow them unless a case clearly needs
otherwise, and say why in the PR when you don't.

- **Avoid checkbox and radio lists.** Pick the control by how many options
  there are:
  - **On/off:** `fr-toggle-button` (`fr-toggle-button-field` in forms),
    outlined when off and filled with the accent when on. The label names
    the setting and stays the same in both states; in the field it is the
    button's text. Several independent settings are a row of toggle buttons.
  - **Several filters at once** (kind, rarity, traits): `fr-toggle-group`, a
    wrapping row of toggle buttons whose `[(value)]` is the set of selected
    keys, with a clear-all action; one Tab stop, arrow keys move between the
    buttons. Up to 8 options; more are a `fr-combobox` with `multi`
    (`[values]`, `(loadMore)` with `hasMore` and `loadingMore`). Never a
    checkbox list.
  - **Narrowing a list** (`fr-filter-bar`, `/data`): chips `[property][operator][value][x]`
    (`fr-filter-chip`). _Add filter_ opens `fr-filter-menu`, a searchable property list grouped by `FilterField.group`
    (ungrouped fields first), in an `fr-dropdown`; picking one makes a draft chip and opens its value editor in place
    (`fr-filter-values`, by field kind). The operator is an `fr-dropdown` on the chip. No Apply: a filter joins `[(value)]`
    with its first value. Backspace removes a chip, `/` opens _Add filter_. Below `lg` the chips are `readonly`
    (visible, removable) and a _Filters_ button opens an `fr-drawer` (`param="filters"`) with one `fr-filter-drawer-row`
    per filter. The bar needs the router, for the drawer.
  - **One of 2-3 options:** `fr-segmented` (`fr-segmented-field` in forms),
    every option visible as a button group.
  - **One of 4 or more:** `fr-picker` (`fr-picker-field`, `/data`), a table that opens
    inline, with a search box and sortable columns. Features use it
    for every pick; `fr-select` stays in frontier for a future short
    list, but lint bans it in features and ui libs (ADR-0054). `fr-combobox` is for
    the content search, a typed name lookup whose options carry `tags`, and (with `multi`) a long filter list.
    Columns come from `tableSchema<Row>()`; the feature runs the query from
    `(searched)`, the order from `(sorted)` and the next rows from `(loadMore)`,
    and passes the rows back. Scroll to load more, never numbered pages. A short
    fixed list is a picker whose feature filters the rows it holds.
- **No confirmation steps** in data entry: values save as they change (see
  Inline editing in `routes.md`) and Revert undoes them. Confirmation is
  only for destructive, irreversible actions (rule 4 above).

## Mobile first

Phones and tablets are the primary targets. Desktop is the same layout with
more room, never a separate design.

- **Container queries, never viewport breakpoints.** Layout responds to the
  space a region actually has, so the same component works full width on a
  phone and in a narrow column on desktop. Frontier has no viewport
  breakpoints (`--breakpoint-*` is wiped). Container sizes are `@sm` (24rem),
  `@md` (40rem) and `@lg` (56rem), exposed as `Container` in `tokens.ts`.
  Unprefixed classes are the narrow layout; variants only expand it.
- **Only layout primitives are responsive.** `fr-box`, `fr-grid` and
  `fr-stack` are the only components that may use container variants. Every
  other component, frontier's own included (`fr-page`, `fr-shell`, …),
  composes them and has no responsive CSS, with a few exceptions (`fr-rail`,
  `fr-drawer`, `fr-shell`'s fixed panel) that set their own width beside the page body. Need new responsive behaviour? Add
  an input to a primitive. Lint (`pioneer/layout-variants`) bans viewport
  variants (`sm:`, `max-*:`, …), container variants outside the primitives,
  and container sizes other than `@sm|@md|@lg` (`@max-*`, `@[…]`). The
  built-CSS check fails on any viewport width media query.
- **The primitives.**
  - `fr-box`: a region. Query container, `width="full|prose|page"`,
    `paddingBlock` and `paddingInline`, each a space step or an inset
    (`inset-control|panel|page`); `paddingInline="gutter"` widens with the box.
    One class per axis, so block and inline padding never collide.
  - `fr-grid`: `[columns]` is the count once the grid is wide enough: one
    column when narrow (two for six-up), more at `@md` / `@lg` of the grid's
    own width. `minItem` is fluid at every width. `termFrom="sm|md|lg"` is
    the term/value layout: one column, then a fixed term column and a value
    column. `query="parent"` follows the nearest container around the grid
    and gives the host no box, for rows that follow an outer container's width
    (`fr-description-item`'s term and value).
  - `fr-stack`: vertical by default; `horizontalFrom="sm|md|lg"` makes it a
    row once the stack itself is that wide.
  - An element can't query its own size, so grid, box and responsive stacks
    are a container host around an inner layout element. Containers fill
    their parent's width (inline-size containment stops them shrink-wrapping
    content), so don't put one inside a horizontal flex row without a width.
- **One column of content on phone.** Nothing scrolls sideways except an
  explicit overflow region (such as a table). Don't hide content on
  phone to make it fit; reflow it.
- **Touch targets are at least 44px (2.75rem).** Buttons, controls, select
  options and inline-edit triggers meet this by default and shrink only for
  a mouse or trackpad. The control scale does it once: `h-control-xs|sm|md|lg`
  (and `min-h-`, `w-`, `ps-`, `pe-` forms) is 2.75rem by default (`lg` is 3rem)
  and gets its compact size under `@media (pointer: fine)` in `semantic.css`, so
  components write one class and never pair `h-touch` with `pointer-fine:`.
  Prefer `min-h-control-*` so wrapped text never clips; a square icon-only
  control sets `h-control-*`. That's an input-capability query, not a layout
  breakpoint. Never rely on hover to reveal anything.
- **Line-heights are rem on the 4px grid.** Each `--text-*--line-height` is a multiple of 0.25rem, never a ratio, so rows
  land on whole pixels and `h-lh` (skeleton, alert and empty-state icons) matches a line of that text. Display to
  subheading text also sets `text-balance`.
- **Text inputs use `text-body` (16px) or larger** so iOS doesn't zoom on
  focus.
- **Safe areas.** `fr-shell` pads for notches and home indicators via
  `env(safe-area-inset-*)`; the app's viewport meta needs
  `viewport-fit=cover`. Anything fixed to a screen edge pads the same way.
- Use `min-h-dvh`, not `100vh`, so mobile browser chrome doesn't clip pages.

## Gap ladder

A part owns the gap between its children, by the role of what it holds (`GapRole` in `tokens.ts`). A page never
re-states it; it picks a `gap` only when it composes parts itself.

| Role (`GapRole`) | Gap   | Holds                                                         |
| ---------------- | ----- | ------------------------------------------------------------- |
| `Page`           | `xl`  | A page body: header, cards, drawer (`fr-page`)                |
| `Card`           | `md`  | A card or section: header, body, footer; `fr-stack` default   |
| `ListItem`       | `sm`  | The items of `fr-list` and `fr-description-list`              |
| `Row`            | `sm`  | The cells of a row: media, content, actions                   |
| `Text`           | `2xs` | A title and its caption or description; a label and its field |

Below the ladder, `xs` spaces chips and inline controls, `3xs` an icon and its text inside one control. `lg`, `2xl`
and `3xl` separate groups of cards and page regions.

Secondary text has two tones: a caption (a byline, a label) is `subtle`, a field hint is `muted`.

## Plain controls vs form fields

Prefer inline editing; use a form only where values must go in together,
such as creating a character.

- **Plain controls** (`fr-text-input`, …) are just the value widget:
  `[(value)]`, `(committed)` on Enter or a pick, `(cancelled)` on Escape,
  `ariaLabel`. No label, hint or error. Use them in `fr-inline-field`.
- **Form fields** (`fr-text-field`, …) are a plain control assembled in
  `fr-field` with `fr-label` and `fr-field-hint` / `fr-field-error`, and
  implement `FormValueControl<T>` (`@angular/forms/signals`), so bind them
  with `[formField]`. Need a different arrangement? Compose the parts
  yourself: the control inside `fr-field` picks up its id, description,
  invalid and required state through DI, and registers itself with the field,
  so `[formField]` on the plain control feeds the field. An empty
  `<fr-field-error />` shows the first validation error of its controls (once
  touched); hint and error both show and both go in `aria-describedby`.
  `orientation="horizontal"` puts the label beside the control, `required` marks
  the label and sets `aria-required` on inputs, text areas, selects and comboboxes
  (the other controls' roles do not support it). `fr-combobox multiple` holds its
  picks in `values`, so `[formField]` does not bind it.

Signal forms own form state; TanStack Form is not used.

## Async versions

Every component that triggers work has an async version with the same four
states, named as TanStack Query names them: **idle → pending → success →
idle**, or **error**.

- **pending**: a conic-gradient arc turns round the control's border, `aria-busy`, further presses ignored.
- **success**: the border flashes green for `SUCCESS_FLASH` (2s), then back to idle.
- **error**: the border flashes red, and the message inline next to the trigger (`fr-alert`, linked by
  `aria-describedby`) until the next attempt. Never a toast.

| Plain           | Async                                   |
| --------------- | --------------------------------------- |
| `fr-button`     | `fr-async-button [action]`              |
| a region        | `fr-async-region` over a TanStack query |
| a plain control | `fr-inline-field` + `InlineEdit<T>`     |

`injectAsyncAction(() => fn)` is the shared core: a TanStack mutation
(`injectMutation`) plus the success flash, exposed as signals (`status`,
`isPending`, `errorMessage`, …) with `run()` / `reset()`. Build new async
components on it. `fr-async-form` validates with signal forms' `submit()`
first, so an invalid form never runs the action or shows a tick; Mod+Enter
submits it. An `fr-async-button type="submit"` inside an `fr-async-form`
shows the form's submission (found through DI).
