# 0091. Route changes use view transitions on the page body

- Status: Proposed
- Date: 2026-11-29

## Context

A route change replaces the page at once: the old body disappears and the new one (usually a skeleton) is there on the
next frame. The motion rules in `libs/frontier/AGENTS.md` cover list changes, save ticks and region swaps inside a
page, but nothing carries the viewer from one page to the next. The shell, header and footer do not change between
pages, so only the body should move.

## Decision

1. **Use the platform.** Angular's `withViewTransitions` runs each navigation inside
   `document.startViewTransition`. No animation library, no router outlet wrapper.
2. **Name the body and the header.** `fr-shell`'s `<main>` carries `view-transition-name: fr-page` (the `page-transition`
   utility), and its sticky header `fr-header` so it paints above the body while that scrolls under it. The root
   snapshot plays no animation, so the header, panel and footer stay still. Nothing else gets a name: a second name is a
   new decision in this ADR.
3. **A cross-fade, with no direction.** The old body fades out on `--fr-duration-exit` and `--fr-ease-exit`, the new
   one in on `--fr-duration-move` and `--fr-ease-move`. Back and forward play the same fade; direction would add motion
   to a page change that already means something by its content (motion never carries meaning alone).
4. **Skipped, in `frontierRouteTransitions`.** The options skip the transition (`transition.skipTransition()`) when:
   - the viewer prefers reduced motion (skipped in script, so the page is never held on a snapshot; the CSS also sets
     `animation: none` on the view-transition pseudo-elements, which the global clamp does not reach);
   - the primary-outlet path is unchanged: a filter or sort in the query, the fragment, or the `detail` drawer outlet
     is not a page change;
   - the browser already animated the gesture (`PopStateEvent.hasUAVisualTransition`, the iOS swipe back), tracked by
     `provideRouteTransitions`.

   `skipInitialTransition` is set, so first load plays nothing.

5. **No support, no change.** Without `document.startViewTransition`, Angular updates the DOM directly and navigation
   is what it is today. There is no polyfill.

## Consequences

- A transition captures a snapshot and blocks pointer input to the page for its length. It is one `move` duration at
  most, and a route that has not settled still shows its skeleton, so the no-full-page-load rule holds: the fade
  reveals the skeleton, it does not wait for data.
- Animations running on the old page (a pending arc) freeze for the duration of the fade.
- Focus is unchanged: a view transition does not move it, and nor did the router before it.
- A page that wants a shared-element morph needs its own named element and a change here.
