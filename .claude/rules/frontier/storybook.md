---
paths:
  - '**/*.stories.ts'
  - '**/.storybook/**'
  - 'libs/frontier/src/storybook.ts'
  - 'libs/frontier/src/lib/testing/**'
  - '**/*.component.spec.ts'
  - 'libs/frontier/src/lib/**/*.component.ts'
---

# frontier: stories and specs

## Storybook

Every component has a story next to it (`<name>.stories.ts`). Add one with
each new component or variant. `nx storybook frontier` serves it,
`nx build-storybook frontier` builds it (targets come from
`@nx/storybook/plugin`). It runs on Vite through
`@analogjs/storybook-angular`, zoneless, with frontier's CSS, router,
TanStack Query and the `en` messages provided in `.storybook/preview.ts`;
the toolbar switches theme and colour mode. That preview comes from
`storybookPreview` (`src/storybook.ts`, `@pioneer/frontier/storybook`),
which every `ui` library's Storybook shares; `nx storybook storybook`
serves Pioneer's Storybook, which composes them all (`apps/storybook`).

- Import story types from `@analogjs/storybook-angular`, never
  `@storybook/angular`.
- Story templates use only `fr-*` components, like feature templates. Demo
  copy may be literal: stories are not shipped, and Tailwind doesn't scan them.
- Simulated server work uses `succeedSlowly` / `failSlowly`
  (`testing/story-actions.ts`), so pending states are visible.
- Storybook's types bring in `@types/node`. Code that keeps a timer id as a
  `number` calls `window.setTimeout`, which stays the DOM overload.

### Story tests

`nx test-storybook frontier` (in `affected` and CI; `ci:storybook` runs every
library's) runs every story as a
test in headless Chromium through the Vitest addon, rendered once in the frontier theme and
dark mode: its `play` function, then axe. Any axe violation fails, colour contrast included. Then
`themeContrastSweep` (`testing/theme-contrast-sweep.ts`, registered in each library's `vitest.setup.ts`) switches
`<html>` to every other theme and mode in `THEMES` and runs axe's `color-contrast` rule alone, with no second render,
so a new theme is checked in every story with no test code. A story that turns `color-contrast` off, or sets
`a11y.test` to `off` or `todo`, is skipped. `check:contrast` covers token pairs too. On Linux the devshell provides
Chromium from nixpkgs (macOS has no Nix browsers wired up yet). The
`playwright` version in `package.json` must equal nixpkgs' `playwright-driver`.

- Fix a violation rather than silence it. A known one waits on its fix by
  turning that rule off in the story's `parameters.a11y.config.rules`, with a
  comment linking the issue.
- Interaction tests are `play` functions using `storybook/test`. Storybook's
  `userEvent` sends synthetic events, which never trigger native behaviour
  (Enter on a `<summary>`); press real keys with `pressKeys`
  (`testing/story-keyboard.ts`) and tag that story `!dev` so it runs only in
  the runner (`fr-disclosure`'s Keyboard story). `hover`
  (`testing/story-pointer.ts`) moves the real mouse, for `:hover`.

## Specs

Every component also has a sibling spec (`<name>.component.spec.ts`) and a story. A part only
reachable through the component that assembles it
(`fr-list-item`, the field parts) opts out in
`tools/check-component-coverage.ts`, naming the spec or story that covers it.
Specs that need content projected into `ng-template` slots render a host
component from `src/lib/testing/` (`AsyncRegionHost`, `VirtualListHost`).
