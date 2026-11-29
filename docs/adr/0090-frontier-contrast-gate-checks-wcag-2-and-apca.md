# 0090. Frontier's contrast gate checks WCAG 2 and APCA

- Status: Proposed
- Date: 2026-11-29
- Amends: [0086](0086-frontier-colour-scales-are-12-steps-with-both-modes-in-one-token.md), [0088](0088-frontier-fixed-hue-colours-come-from-one-hue-list.md)

## Context

`check:contrast` gated every declared token pair on the WCAG 2 ratio alone, the measure axe applies. The ratio rates
light text on dark surfaces generously: `fg-subtle` on the dark overlay surface was 4.8:1, a pass, yet APCA puts it at
Lc 48, which reads poorly for the thin serif faces (Crimson Pro, Fraunces) body text uses. The earlier rule left APCA
out while it was a WCAG 3 draft.

## Decision

1. **Both gates run.** A pair must reach its WCAG 2 ratio, which stays the pass condition where WCAG 2 requires it
   (axe still fails the stories on it), and its APCA Lc. A failure lists both numbers.
2. **Each pair has a use.** `ContrastUse` in `contrast-pairs.ts` is `BodyText`, `UiText`, `LargeText` or `NonText`,
   and one table gives each its ratio and its Lc: 75, 60, 45 and 30, APCA's simple levels for 16px text, large or
   bold text and non-text. Adding a pair means choosing a use, never a number.
3. **APCA is implemented in `tools/token-contrast.ts`** from the published APCA-W3 0.0.98G-4g formula, with its
   constants in `tools/colour-space.ts`, over the same oklch-to-sRGB colours as the ratio. There is no dependency.
4. **Themes join the gate by being a `Theme`.** The check walks every `Theme` and `ColorMode`, so a new theme is
   covered with no code change.
5. **The dark ramp is retuned to clear the gate.** Dark steps 10 and 11 of the neutral ramp and steps 9 to 11 of the
   accent, danger, success and info ramps are lighter, so caption and status text and the text on a solid fill reach
   Lc 60. The light ramps already did.

## Consequences

- Dark mode's secondary text and solid fills are lighter. Everything that reads the same steps shifts with them: the
  dark chart series (accent, info, success and danger at step 9), the cue text and the focus ring. Surfaces, lines and
  the warning ramp are unchanged, so the chart series sit closer together in lightness and further from warning.
- Lc is a draft measure and may change with WCAG 3. The constants are in one place, and the ratio gate does not move.
- Disabled text stays out of the list, as before: it is exempt.
