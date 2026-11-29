---
paths:
  - 'libs/frontier/**'
---

# frontier: building components

## Rules

- **One owner per native element.** Inside frontier, each element with
  behaviour or semantics is rendered by exactly one primitive, and everything
  else composes that primitive: `<button>` only in `fr-button` (and the select trigger and the table's
  column menu trigger, whose `ngMenuTrigger` needs the button itself), `<input>` only in `fr-input` (the text,
  search, number and date controls compose it; the
  combobox, picker and file button keep their own), `<a>` only in `fr-link`, `<label>` only in `fr-label`,
  `<form>` only in `fr-async-form`, `<h1>`–`<h4>` only in `fr-heading`, `<p>`, `<pre>`,
  `<code>`, `<kbd>`, `<abbr>`, `<q>`, `<em>` and `<strong>` only in `fr-text`, `<blockquote>` only in
  `fr-quote`, `<ul>` / `<ol>` only in `fr-list` (whose `fr-list-item` hosts are
  the items, `role="listitem"`), table elements only in `fr-table`, `<svg>` only in `fr-icon`,
  `<textarea>` only in `fr-text-area`, `<details>` / `<summary>` only in
  `fr-disclosure`, `<hr>` only in `fr-divider`, `<img>` only in `fr-image`, `<meter>` only in `fr-meter`,
  `<fieldset>` / `<legend>` only in `fr-field-set`.
  `<li>`, `<dl>`, `<dt>` and `<dd>` are banned: rendered inside a component
  they leave its host between list and item (`fr-description-list` uses
  list, term and definition roles instead). Elements with no owner yet
  (`cite`, `progress`, …) fail lint:
  add a primitive first. `<select>` is banned for good (`fr-select` builds on
  `@angular/aria`); `<dialog>` is owned by `fr-drawer` and `fr-modal` (the modals), which share the `fr-sheet`
  header. Only `div`, `span` and the landmark and sectioning
  elements are free; any element missing from the ownership map
  (`tools/eslint/no-native-elements.ts`) fails, so classify it there first.
- **Tokens only.** Components take token names (`gap="md"`, `tone="muted"`),
  never lengths or colours. Inside frontier, only semantic utilities exist:
  the default Tailwind palette, spacing, type, radius, shadow, duration, easing (only the four motion eases remain),
  opacity, z-index and animation scales are wiped in
  `src/styles/frontier.css`.
- **Sharp and flat.** Depth is surface lightness and a line, never a shadow, and frames are sharp ([ADR-0089](../../../docs/adr/0089-frontier-depth-is-surface-and-line-and-frames-are-sharp.md)
  lists every exception and how to add one). Lint enforces it: `rounded-*` / `shadow-*` / `ring-*` / `drop-shadow-*` /
  `text-shadow-*` are banned (`pioneer/class-tokens`), the base layer squares off native controls, and the built-CSS
  check fails on any radius or shadow. Separate and elevate with borders (`border-line-*`, or `fr-divider` between
  regions) and surface colours.
- **No arbitrary values, pixels or raw numbers** in class strings
  (`pioneer/class-tokens`): no `h-[2.75rem]`, `p-(--x)`, `data-[x=y]:`,
  `h-px`, `opacity-50`, `z-10`, `duration-150`, `w-1/2`, `bg-x/50` or `!`.
  Need a value? Add a semantic token (tier 2) and map it in `@theme`
  (`h-touch`, `max-h-listbox`, `w-placeholder-md`, `grid-cols-fill-md`,
  `opacity-disabled`, `z-sticky`, `duration-move`, `pt-safe-top`). Need a
  state selector? Add a `@custom-variant` (`highlighted:`). Counts are fine
  (`grid-cols-3`, `flex-1`, `shrink-0`), as are token steps (`gap-2xs`).
- **CVA for every class.** Variants are `cva()` configs
  (class-variance-authority) whose maps are literal strings, so Tailwind's
  scanner sees them. Class strings live only in `cva()` / `cx()` calls, a
  component's `host.class`, or a `{…} satisfies Record<Token, string>` map
  (shared maps are in `tokens.ts`: `gapVariants`, `paddingVariants`,
  `toneVariants`); lint checks exactly those. Frontier templates never hold
  class strings: they bind `[class]` to a cva result
  (`pioneer/no-template-styling`). Customisation is a new variant, never a
  class passed in. Never build a class name by concatenation (`'gap-' + gap`).
- **Small parts, composed.** Like Radix / Reka: a primitive owns one element
  and its variants; bigger components assemble primitives and parts, which
  find their root through DI (`fr-label` and the control inject `Field`).
  Prefer a new part over a new input that switches markup.
- **Separate files.** Every component has a `.ts` and `.html`; no inline
  templates or styles.
- **Const objects, not enums** for every variant set (`Space.Md`,
  `ButtonVariant.Primary`).
- **Logical directions only.** `ms`/`me`, `ps`/`pe`, `start`/`end`,
  `border-s`/`border-e`, `text-start`/`text-end`, so layouts flip for
  right-to-left locales. `class-tokens` rejects `ml-*`, `left-*`,
  `text-left` and the rest. Safe-area padding (`pl-safe-left`) is the
  exception: a notch sits on a physical edge.

## TanStack

- **Query:** Server state: stores use `injectQuery` and update the cache; async components use mutations. Apps call
  `provideTanStackQuery`.
- **Pacer:** `InlineEdit`'s save debounce (`Debouncer`), `fr-search-input`'s, `fr-combobox`'s and `fr-picker`'s query
  debounce.
- **Hotkeys:** Enter / Escape on plain controls (scoped to the control), Mod+Enter in `fr-async-form`.
- **Table:** `fr-table`: sorting, semantic table, token styling. Build columns with `tableColumns<Row>()`. Cells of
  table and picker take their padding, type and alignment from `dataCellVariants` (`/data`; its `card` role is
  reserved for card mode); never set cell padding by hand.
- **Charts:** `fr-chart`: series use `--fr-chart-1…6`, axes use the text colour; both follow dark mode.
- **Virtual:** `fr-virtual-list`: window-scrolled, measured rows; the page scrolls, not the list. `fr-combobox`,
  `fr-picker`: rows scroll inside the panel.

Store and Form are not used: signals cover client state and signal forms
cover forms.
