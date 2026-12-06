---
paths:
  - 'libs/frontier/**'
---

# frontier: building components

## Rules

- **One owner per native element.** Inside frontier, each element with behaviour or semantics is rendered by exactly
  one primitive, and everything else composes it. The ownership map is `tools/eslint/no-native-elements.ts`: classify
  a new element there first. `<dialog>` is owned by `fr-drawer` and `fr-modal`, which share the `fr-sheet` header.
- **Tokens only.** Components take token names (`gap="md"`, `tone="muted"`),
  never lengths or colours. Inside frontier, only semantic utilities exist:
  the default Tailwind palette, spacing, type, radius, shadow, duration, easing (only the four motion eases remain),
  opacity, z-index and animation scales are wiped in
  `src/styles/frontier.css`.
- **Sharp and flat.** Depth is surface lightness and a line, never a shadow, and frames are sharp ([ADR-0089](../../../docs/adr/0089-frontier-depth-is-surface-and-line-and-frames-are-sharp.md)
  lists every exception and how to add one). Separate and elevate with borders (`border-line-*`, or `fr-divider`
  between regions) and surface colours.
- **Add a token, not a value.** Need a value? Add a semantic token (tier 2) and map it in `@theme`. Need a state
  selector? Add a `@custom-variant` (`highlighted:`).
- **CVA for every class.** Variants are `cva()` configs
  (class-variance-authority) whose maps are literal strings, so Tailwind's
  scanner sees them. Class strings live only in `cva()` / `cx()` calls, a
  component's `host.class`, or a `{…} satisfies Record<Token, string>` map
  (shared maps are in `tokens.ts`: `gapVariants`, `paddingVariants`,
  `toneVariants`). Frontier templates never hold
  class strings: they bind `[class]` to a cva result. Customisation is a new variant, never a
  class passed in. Never build a class name by concatenation (`'gap-' + gap`).
- **Small parts, composed.** Like Radix / Reka: a primitive owns one element
  and its variants; bigger components assemble primitives and parts, which
  find their root through DI (`fr-label` and the control inject `Field`).
  Prefer a new part over a new input that switches markup.
- **Const objects, not enums** for every variant set (`Space.Md`,
  `ButtonVariant.Primary`).
- **Logical directions only.** `ms`/`me`, `ps`/`pe`, `start`/`end`, so layouts flip for right-to-left locales.
  Safe-area padding (`pl-safe-left`) is the exception: a notch sits on a physical edge.

## TanStack

- **Query:** Server state: stores use `injectQuery` and update the cache; async components use mutations. Apps call
  `provideTanStackQuery`.
- **Pacer:** `InlineEdit`'s save debounce (`Debouncer`), `fr-search-input`'s, `fr-combobox`'s and `fr-picker`'s query
  debounce.
- **Hotkeys:** Enter / Escape on plain controls (scoped to the control), Mod+Enter in `fr-async-form`.
- **Table:** `fr-table`: sorting, semantic table, token styling. Build columns with `tableColumns<Row>()`. Cells of
  table and picker take their padding, type and alignment from `dataCellVariants` (`/data`; its `card` role is
  the title of a card in card mode); never set cell padding by hand.
- **Charts:** `fr-chart`: series use `--fr-chart-1…6`, axes use the text colour; both follow dark mode.
- **Virtual:** `fr-virtual-list`: window-scrolled, measured rows; the page scrolls, not the list. `fr-combobox`,
  `fr-picker`: rows scroll inside the panel.

Store and Form are not used: signals cover client state and signal forms
cover forms.
