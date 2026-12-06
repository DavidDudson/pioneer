# 0074. A full-screen dice overlay and a result toast are allowed for rolls

- Status: Proposed; rule 7 amended by [0089](0089-frontier-depth-is-surface-and-line-and-frames-are-sharp.md)
- Date: 2026-10-31
- Amends: rules 3 and 4 of ADR-0065

## Context

ADR-0065 keeps toasts and every overlay banned: feedback is inline, next to what caused it. A roll is the one event
where the player wants the opposite. The dice should tumble across the whole screen, and the result should stay in
view without moving the page or taking the player away from the button they pressed. An inline result next to a
roll button would be hidden when the page scrolls, and one element per roller cannot be consistent across the sheet,
the play page and inline text rolls.

## Decision

1. **Roll overlay.** While a roll plays, a transparent canvas covers the viewport. It is `aria-hidden`,
   `pointer-events: none` and holds no focus, so the page stays interactive underneath. It is mounted for the roll
   and removed when the dice have settled and faded out.
2. **Roll toast.** When the dice settle, a small rounded `role="status"` toast at the bottom centre shows the
   roll's name, then one row per damage type, each its total in that type's colour with the type's name. Dice and flat
   terms count alike: `1d6[fire]+10[force]` shows a fire row and a force row. Terms with no type share one plain row,
   so an untyped roll shows its total alone. It dismisses itself after a short delay, a newer roll replaces it, and it
   is the accessible way to learn the result. It never holds a control the player must use, with one future exception: a
   button that opens the roll log.
3. **The engine owns the result.** The rules engine rolls the faces with the app's random source. The animation is
   told which faces to land on (predetermined outcomes), so it can never change a total.
4. **`prefers-reduced-motion`** skips the overlay: the toast appears at once.
5. **Scope.** This is the only toast and the only overlay outside `fr-drawer`. Any other toast or overlay still needs
   its own ADR, and ADR-0065 rules 3 and 4 otherwise stand.
6. **Library.** `@3d-dice/dice-box-threejs` (Three.js and cannon-es), loaded with a dynamic import on the first roll
   so it stays out of the initial bundle. It was chosen over `@3d-dice/dice-box` because only it can land on faces
   the caller gives it. Its textures are static assets of the web app.
7. **Corners.** The toast has large rounded corners, which frontier's sharp-and-flat rule forbids. `--radius-toast` and
   `rounded-toast` are the one radius, used by `fr-toast` alone; `pioneer/class-tokens` and the built-CSS check allow
   that utility and nothing else.
8. **Colour.** Dice and each row's total are coloured by damage type from frontier tokens (`--fr-damage-<type>`), read
   from the computed style when the dice are built, so both themes and modes work. Each row also names its type: colour
   is never the only carrier.

## Consequences

- Rolls feel physical, and the result is visible wherever the player is on the page.
- The library cannot colour dice of one throw separately, so a roll of several damage types throws all its dice in the
  first type's colour; the toast sums and names each type in its own row, and the roll log breaks each total down further.
- A WebGL canvas and Three.js are a new dependency and a lazy chunk; the first roll pays the load, which is why the
  toast also works without the animation.
- `pioneer/no-interruptions` still bans `<dialog>`, `role="dialog"` and internal `href`; the toast uses
  `role="status"` and needs no exception.
- Reviewers hold the exception to rolls: no other feature gets a toast under this ADR.

## Where the pieces live

Frontier knows no dice (ADR-0028). It keeps the generic parts: `fr-toast` (the polite status panel, with a
`celebrate` or `alarm` edge), `fr-screen-overlay` (the click-through full-viewport layer, with a `surface` to draw
into) and `fr-screen-flash` (a gold or red wash). The dice meaning lives in `libs/play/ui`: `pio-roll-toast`,
`pio-dice-overlay` and `pio-natural-burst` map a natural 20 or natural 1 onto them, and `pio-roll-stage` mounts
them. The tokens are `--fr-celebrate` and `--fr-alarm`.
