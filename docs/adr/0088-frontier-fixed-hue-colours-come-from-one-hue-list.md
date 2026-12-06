# 0088. Frontier's fixed-hue colours come from one hue list

- Status: Proposed
- Date: 2026-11-29
- Amends: [0083](0083-frontier-primitive-tokens-are-dtcg-generated-by-terrazzo.md), [0086](0086-frontier-colour-scales-are-12-steps-with-both-modes-in-one-token.md)

## Context

The 14 damage types, 4 rune tiers and the celebrate and alarm flashes were hand-typed `oklch()` literals in
`semantic.css`, twice (dark and light), with each lightness tuned by eye. Nothing checked that two damage colours stay
apart for a colour-blind viewer. ADR-0083 left generated damage and rune colours as future work.

## Decision

1. **One hue list.** `src/tokens/signal-hues.json` holds a hue, a chroma and a tone per entry, and the contrast target
   per mode. It is not DTCG: these colours are not ramp steps, and a lightness solved against surfaces has no place in a
   DTCG token's value. Terrazzo stays the generator for ramps and scales.
2. **A script writes the CSS.** `tools/generate-signal-colours.ts` runs after `tz build` in `bun run tokens`. It solves
   each colour's lightness per mode by bisection, so it reaches the target contrast against every surface, then steps
   `tone` further from the surface. It writes `signal.color.css`, which `check:tokens` diffs. The surfaces come from the
   same cascade `check:contrast` reads, so the solver and the check cannot disagree.
3. **A separability gate.** `check:contrast` simulates protanopia, deuteranopia and tritanopia (Machado 2009, full
   severity) and fails when two damage colours are closer than `MIN_DISTANCE` in OKLab, in any theme and mode.
4. **`semantic.css` holds no literal colour.**

## Consequences

- A new damage type is one entry in the hue list, and the contrast and separability gates cover it.
- `MIN_DISTANCE` is 0.03, the best the 14 types reach with hues near their familiar ones and a bounded lightness
  spread. Colour is a second cue: the type is always named beside it.
- Changes to ADR-0086: `semantic.css` mode blocks hold only surfaces and text on a bright solid. The fixed-hue colours
  live in the generated `signal.color.css`.
