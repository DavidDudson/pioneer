# 0089. Frontier's depth is surface and line, and its frames are sharp

- Status: Proposed
- Date: 2026-11-29
- Amends: rule 7 of [0074](0074-dice-roll-overlay-and-result-toast.md)

## Context

Frontier's "sharp and flat" rule lived as prose in the frontier agent guide (now `.claude/rules/frontier/`), with its
one named exception (the roll toast's corners, ADR-0074) written beside it. Two more shapes were added since, the
circular character avatar and the hexagonal gem, each as a `clip-path` utility with a comment saying why. Elevation
became a scale of four levels, each a surface and a line (`--fr-elevation-<level>-surface` and `-line`). Nothing says
in one place what the model is, which shapes are allowed to break it, or how a new one is added.

## Decision

1. **Depth is surface lightness and a line.** A component's level is a surface colour and a border colour from the
   elevation scale (`flat`, `raised`, `overlay`, `modal`). There are no shadows in any theme: no `box-shadow`,
   `text-shadow` or `drop-shadow`, no shadow tokens, no radius tokens other than `--radius-toast` (see Exceptions),
   and no blur-based glow (review-only: the built-CSS check matches `box-shadow`, `text-shadow` and `drop-shadow()`).
2. **Frames are sharp.** Boxes have square corners. Native controls are squared off by the base layer.
3. **Exceptions are named, and these are all of them** (table below).
   The avatar and gem are clips, not radii, so no `border-radius` reaches the built CSS.
4. **Adding an exception.** A new exception needs all of: a shape that carries meaning a square cannot; one component
   (or one family) that uses it; a utility named for the shape, never a general `rounded-*` (`rounded-toast` predates
   this rule); a row in the exceptions table, in a change to this ADR; and an update to `pioneer/class-tokens` and
   `tools/check-built-css.ts` only where the mechanism needs it. A clip is preferred to a radius, and a clipped
   component draws its line inside the clip, since the clip cuts borders and focus outlines at its edge.
5. **`.claude/rules/frontier/build.md`** keeps the rule short and points here.

## Exceptions

| Exception         | Where                                     | Mechanism                         | Reason                                                                                    |
| ----------------- | ----------------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------- |
| Roll toast radius | `fr-toast`, used by the roll result toast | `--radius-toast`, `rounded-toast` | A transient, floating result reads as a different kind of thing from the page (ADR-0074). |
| Circular avatar   | `fr-character-avatar` portrait and badges | `clip-circle` (`clip-path`)       | A portrait token is round by convention and the wound ring needs a circle to follow.      |
| Gem hexagon       | `fr-gem`                                  | `clip-gem` (`clip-path`)          | The cut-stone outline is the gem's identity; no other shape reads as a gem.               |

## Consequences

- The rule has one source. The frontier rules no longer list exceptions of their own.
- Amends ADR-0074 rule 7: the toast radius stays, now one row of a table rather than the only exception.
- A shadow, a radius or a new clip without a row here is a review finding, and lint or the built-CSS check catches the
  first two.
