---
name: frontier-taste
description: Load frontier's visual rules before building, restyling or reshaping UI. Use for templates, components, stories, themes, tokens, colour, typography, elevation, motion or spacing in libs/frontier, libs/*/ui, libs/*/feature or apps/web. Not for API, Elysia, Drizzle, migrations, rules engine or content import work.
---

# frontier taste

frontier's look is fixed by tokens. Path-scoped rules load only after a matching file is read, so read the ones below
before you choose anything visual. This skill links them and restates none.

## Read first

Open the file for each decision you are about to make. All are in `.claude/rules/frontier/` unless noted.

- Colour role, token tier, elevation level: [theme.md](../../rules/frontier/theme.md#token-tiers)
- Typeface role: [theme.md](../../rules/frontier/theme.md#fonts)
- Motion role: [theme.md](../../rules/frontier/theme.md#motion)
- Text variant, heading level, which component to use: [components.md](../../rules/frontier/components.md)
- Spacing, icons, figures, who may style: [ui.md](../../rules/frontier/ui.md)
- Wording of any user-facing string: [voice-and-tone.md](../../../docs/voice-and-tone.md)
- A new frontier component: [build.md](../../rules/frontier/build.md)
- Its stories and specs: [storybook.md](../../rules/frontier/storybook.md)

## Token-only

The generic `frontend-design` skill does not apply here. It pushes for a distinctive aesthetic; frontier already has
one.

- Pick a token or a role. Never invent a hue, font family, shadow, radius, duration or easing.
- A need the tokens do not cover is a new token or component in frontier (ADR-0028), not a one-off value in a feature.
- `frontend-design` is useful only for proposing a new theme's parameters, inside the theme contract.

## Before you finish

Run the checks in the [checks skill](../checks/SKILL.md). `mob-review` runs the `pioneer-frontier` and `pioneer-visual`
personas over UI changes.
