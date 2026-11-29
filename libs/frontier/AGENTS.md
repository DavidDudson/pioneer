# frontier: agent guide

frontier is Pioneer's design system and the **only** place Tailwind exists. Its rules live in
`.claude/rules/frontier/`, each scoped to the paths it governs:

- `ui.md`: rules for every UI template, interaction, data entry, mobile first, gap ladder, controls, async
- `components.md`: the component catalogue and heading depth
- `build.md`: building frontier components, TanStack
- `theme.md`: token tiers, themes, contrast, forced colours, fonts, motion
- `storybook.md`: stories, story tests, specs
- `routes.md`: table view in the URL, breadcrumbs, inline editing

The `frontier-taste` skill (`.claude/skills/frontier-taste`) tells an agent which of these to read before UI work.

Claude Code loads each file by its `paths:` globs; other tools read them directly from `.claude/rules/frontier/`.
