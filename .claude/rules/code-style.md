---
paths:
  - '**/*.ts'
  - '**/*.html'
---

# Code style

Lint is strict (`oxlint.config.ts`, extending `@cloudflare/oxlint-config`, every category an error) and is the
source of truth; fix the code, never relax a rule without a reason recorded beside it. Lint states its own fixes, so
these are the rules it does not state or cannot check:

- Domain code has no bare `string`/`number` (`libs/*/domain`, `libs/rules/core`, `libs/rules/sdk`). Ids and quantities are
  Zod brands (`CharacterId`, `Feet`, `Level`, `Milliseconds`); closed sets are const objects (`Attribute`, `DamageType`,
  `ProblemType`). Build a brand with `Brand.parse(...)`, never `as`.
- A brand carries the unit, so names don't repeat it: `REVERT_WINDOW: Milliseconds`, `speed: Feet`.
- Text is a message key in the `en` bundle (`src/i18n/en.json`), spelled out in full: never build a key at
  runtime (`'character.attribute.' + id`); map to full keys in a const object instead. Run `bun run check:messages`
  after touching keys.
- User content (characters, campaigns, homebrew packs) is archived, never deleted: `archived_at`, `archive`/`restore`
  (ADR-0062). Say "archived", not "deleted".
- Project rules oxlint lacks go in `tools/oxlint/pioneer-plugin.ts` (TypeScript) or `tools/eslint/` (templates).
