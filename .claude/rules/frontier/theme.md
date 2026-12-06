---
paths:
  - 'libs/frontier/**'
  - 'tools/theme-contract.ts'
  - 'tools/generate-signal-colours.ts'
  - 'tools/colour-*.ts'
---

# frontier: tokens, themes, fonts, motion

## Token tiers

1. **Primitives** (`primitives.color.css`, `primitives.scale.css`): one
   12-step OKLCH scale per colour role (`--fr-ramp-accent-9`; roles `neutral`,
   `accent`, `danger`, `success`, `warning`, `info`), spacing/type/duration
   scales. Steps mean the same in both modes: 1-2 backgrounds, 3-5 component
   fills (normal, hover, active), 6-8 borders (subtle, default, hover), 9-10
   solids (normal, hover), 11-12 text (low, high contrast). Each step has an
   alpha variant, `--fr-ramp-<role>-a<step>`: the same step as a translucent
   colour over the page. Scales have no colour of their own: each step is
   computed from its role's `--fr-ramp-<role>-hue` / `-chroma`, which the
   theme sets, and dark is the inverse ramp, defined beside light in one
   token (`$extensions.mode.dark`). Both files are generated from
   `src/tokens/primitives.tokens.json` (DTCG, ADR-0083) by `bun run tokens`;
   never edit the CSS by hand. The "Colour scales" story shows every step in the active mode.
2. **Semantic** (`semantic.css`): `--fr-surface-*`, `--fr-fg-*`,
   `--fr-line-*`, and per colour role (`accent|danger|success|warning|info`)
   the same set: `fg`, `line`, `subtle`, `solid`, `solid-hover`,
   `solid-active`, `on-solid` (badges fill with `solid` too); every `on-solid` keeps small text at
   4.5:1 on its fills in every theme and mode,
   spacing names (`3xs … 3xl`), named sizes (`--fr-size-touch`,
   `--fr-size-control-*`, …), motion, opacity, z-index, chart series.
   Colours reference ramp steps only, never a hue. `danger`, `success`, `warning` and `info` mean a state the
   user should read; never use one as decoration (a tinted section, a brand colour). Most colour tokens are written
   once, on the same step in both modes; the mode blocks hold surfaces and text on a bright solid.
   The fixed-hue damage, rune and flash (celebrate, alarm) colours are
   not written by hand: `src/tokens/signal-hues.json` lists a hue, chroma and tone for each, and `bun run tokens`
   (`tools/generate-signal-colours.ts`) solves each lightness per mode into `signal.color.css`. Add a signal colour to that
   list. The "Signal colours" story shows them.
   Elevation levels (`flat`, `raised`, `overlay`, `modal`) are a surface and a line each
   (`--fr-elevation-<level>-surface` / `-line`).
3. **Tailwind mapping** (`frontier.css` `@theme`): exposes tier 2 as
   utilities (`bg-surface-raised`, `text-fg-muted`, `gap-md`,
   `text-heading`, `border-line-subtle`). `system-*` colours are CSS
   system-colour keywords set directly in `@theme` (see [Forced colours](#forced-colours)).

## Themes and colour modes

Two independent axes, both attributes on `<html>`, set by `ThemeStore`
(remembered in localStorage; `apps/web/src/index.html` applies them before
boot):

- **Mode** (`data-mode`): **dark is the default** on plain `:root`; light is
  `data-mode="light"`. The ramps hold each mode's colour, so a
  step means the same in both; `semantic.css` mode blocks hold only what the steps cannot carry (surfaces and
  fixed-hue colours), so every theme gets both modes for free.
- **Theme** (`data-theme`): a file in `src/styles/themes/`. `frontier.css`
  is the default on plain `:root` and defines every parameter; others
  override under `:root[data-theme='<name>']`. A theme sets
  each role's hue and chroma, and may narrow them to one mode with
  `:root[data-theme='<name>'][data-mode='light']` or `…:not([data-mode='light'])`.
  It cannot override a mode-dependent token such as a surface: change
  `semantic.css` instead (see [Theme contract](#theme-contract)).

### Theme contract

A theme file holds parameters only: each role's hue and peak chroma and an optional `--fr-font-display`. A different
surface, line or text step is a semantic-token change (`semantic.css`), not a theme's. Need black or white? Use
`--color-shade` or `--color-light`, the near-black and near-white ends of the neutral ramp in either mode.

Adding a theme: create `themes/<name>.css`, import it in `frontier.css`
after `themes/frontier.css`, add an entry (`name`, `family`, `labelKey`) to `THEMES` in `lib/theme/theme.ts`, a
`frontier.theme.<name>` message to frontier's `en`, and the name to the allow-list in `apps/web/src/index.html`'s boot
script (it applies the stored theme before first paint and starts on `frontier` for any other value).
`tools/theme-registry.test.ts` fails when one of the file, import, entry or allow-list is missing. `Theme`, the
theme store, Storybook, the contrast gate and the theme menu all read `THEMES`, so none of them changes. `family`
(`ThemeFamily`) picks the menu group: `core` themes sit under Dynamic, every other family under its own heading
(`frontier.theme.family.<family>`, mapped in `theme-menu.component.ts`), and a family with no themes shows no group.
Story tests then run axe, contrast included, on every
story in the new theme in both modes, and `bun run check:contrast` checks
every declared token pair in it.

### Token contrast

`styles/contrast-pairs.ts` lists the foreground/background token pairs
components use: `fg-*` and `*-fg` on surfaces and subtle fills,
`<role>-on-solid` on each role's solid fills in every state (fr-button, fr-badge),
`line-focus` on surfaces.
`bun run check:contrast` (in `lint:workspace`, so in CI) works out each pair
from the CSS in every theme × mode, OKLCH clipped to sRGB as Chromium paints
it, and fails a pair below either minimum of its use (`ContrastUse`):
the WCAG 2 ratio, the one axe applies (4.5:1 for text, 3:1 for non-text such
as the focus ring), and APCA Lc, which flags pairs that pass on ratio but read
poorly (thin serif on dark): body text 75, UI text 60, large text 45, non-text
30 ([ADR-0090](../../../docs/adr/0090-frontier-contrast-gate-checks-wcag-2-and-apca.md)).
Each failure lists its Lc and ratio. Retune a ramp step or surface
and the check says which pairs moved; add a pair when a component puts a new
foreground on a new background, choosing its use, never a number. It covers pairs axe can miss: the focus
ring, and combinations no story renders. Control borders (`line-*`) are not
declared yet and do not reach 3:1.

### Forced colours

Under `forced-colors: active` (Windows High Contrast) the browser swaps
every colour for the user's palette, except CSS system colours, and drops
the theme. Anything shown only by a fill disappears: a borderless button's
edge, a pressed or selected state, a meter's fill, a skeleton. Components
restore it with `forced-colors:` variants:

- Pressed and highlighted states fill with Highlight / HighlightText. Every
  button gets a border; a surface always has one. A selected option is
  underlined. A solid badge inverts to Canvas text on a CanvasText fill, and skeletons
  are GrayText.
- Spell out the hover and active pairs of a state
  (`forced-colors:aria-pressed:hover:`): `aria-pressed:hover:` is more
  specific than `forced-colors:aria-pressed:`, and the theme colour it sets
  would be replaced with the user's background.

The `Accessibility/Forced Colours` story turns forced colours on through
CDP (`emulateForcedColors`, `testing/story-forced-colors.ts`) and checks
each state against the system colour it should resolve to
(`paintedAcross` reads a screenshot where `getComputedStyle` can't, such
as a meter's fill). The emulation is on the runner's page, so it is turned
off when the test finishes (`onTestFinished`), not in a Storybook cleanup,
which never runs after a file's last story. In Chrome
DevTools, Rendering → "Emulate CSS media feature forced-colors" shows any
story the same way.

## Fonts

Typefaces are tokens too (`styles/fonts.css`, ADR-0085), in three roles plus two specials:
`--fr-font-display` (page titles, section headings), `--fr-font-ui` (controls, labels, tables) and
`--fr-font-text` (long rules prose and the page default), with `--fr-font-mono` and the wordmark's `--fr-font-brand`.
The Tailwind utilities are `font-display`, `font-ui`, `font-text`, `font-mono` and `font-brand`; never hard-code a
family in a component.

The player's choice is `data-font-body` / `data-font-mono` on `<html>`. The body choice sets the UI and text roles
together, so `readable`, `lexend` and `opendyslexic` always win over the thematic faces; the display face stays
Fraunces for all of them and changes only for `system`, which sets all three to the device's sans. Every stack ends
in a generic family.

`text.variants.ts` and `control.variants.ts` pick the role once, so a feature template names none: headings, `title`,
`display` and `subheading` use display; `label`, `caption`, buttons, button-like links, tabs, options, badges,
breadcrumbs, inputs and tables use UI; `lead` uses text; `brand` keeps `font-brand`. `body`
sets no role and takes the one of what holds it (the page is text, so rules prose reads as text; a table cell reads as
UI). Monospace text keeps `font-mono` in place of the role.

A font file is not bundled: the app loads the faces the current choice needs from Google Fonts on demand
(`FontStylesheets` in `@pioneer/shared/web`), as one `css2` request for every Google family plus the wordmark's own
request (OpenDyslexic comes from Fontsource). A new face goes in `fonts.css` and in the loader's family table, and
`tools/font-roles.test.ts` checks the roles for every choice.

## Motion

Four duration and easing pairs, named for what moves (`semantic.css`, mapped in `frontier.css` `@theme`):

| Role       | Utilities                           | Use                                                          |
| ---------- | ----------------------------------- | ------------------------------------------------------------ |
| `enter`    | `duration-enter` `ease-enter`       | A thing arriving; decelerates in (200ms)                     |
| `exit`     | `duration-exit` `ease-exit`         | A thing leaving; accelerates out, shorter than enter (120ms) |
| `move`     | `duration-move` `ease-move`         | A thing changing place or state, such as a hover (200ms)     |
| `emphasis` | `duration-emphasis` `ease-emphasis` | A one-off attention cue (400ms)                              |

- Pick the pair by role, never by feel. The default Tailwind duration, easing and animation scales are wiped, and
  `ease-in-out` generates nothing.
- A looping or multi-beat animation is a multiple of `duration-emphasis` and uses `ease-emphasis`, declared as an
  `--animate-*` token in `frontier.css` (`calc(var(--fr-duration-emphasis) * 3.5)`), never a literal time. Use it as
  `animate-<name>`.
- Changes in place move on `opacity` and `transform` only, so nothing reflows. Content that arrives
  (`fr-async-view`'s data, an `animated` `fr-list-item`, the Revert button) fades in on `enter` (`enterMotion`); a row
  or button that leaves fades out on `exit` (`leaveMotion`, `animate.leave`); the save tick pops (`popMotion`,
  `emphasis`). Put motion on a real box: `fr-button` and `fr-icon` hosts are `display: contents`, so wrap them. A
  skeleton gives way at once, so the two never share the page.
- Lint (`pioneer/class-tokens`) fails a `duration-*`, `ease-*`, `animate-*` or `transition-*` utility that is not one of
  these tokens, an `--animate-*` token or a frontier `transition-*` utility. A new `@keyframes` needs an entry in
  `styles/motion-keyframes.ts` (its token and use, listed in the `Foundations/Motion` Keyframes story); `verify-styles`
  fails on one without. The decorative animations (wiggle, rune pulse, the natural 20 and 1 flash) are `emphasis` uses.
- Review rule: motion never carries meaning alone. A state shown by motion also shows by colour, text or icon.
- Reduced motion is global: `frontier.css` clamps every animation and transition to 0.01ms under
  `prefers-reduced-motion: reduce`, so a component adds no variant of its own. Animation that must change shape rather
  than shorten (the pending arc, `fr-disclosure`'s `details-motion`) sets its own `prefers-reduced-motion` block.
- Route changes cross-fade only `fr-shell`'s `<main>` (`page-transition`, `withViewTransitions(frontierRouteTransitions)`);
  its header is named only to stay above it. Name nothing else for a view transition
  ([ADR-0091](../../../docs/adr/0091-route-changes-use-view-transitions-on-the-page-body.md)).
