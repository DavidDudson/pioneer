---
paths:
  - '**/*.ts'
  - '**/*.html'
---

# Code style

Lint is strict (`oxlint.config.ts`, extending `@cloudflare/oxlint-config`, every category an error) and is the
source of truth; fix the code, never relax a rule without a reason recorded beside it. Rules that trip agents most:

- Braces on every `if`/`else`/loop body, one-liners included (`eslint/curly`).
- Await into a named const, then branch on the name. `const fileExists = await file.exists(); if (!fileExists)`,
  never `if (!(await file.exists()))` (`pioneer/no-await-in-condition`, also covers loops and ternaries).
- Every function declares its return type, arrow consts included (`explicit-function-return-type`).
- Return types are named and short: an object shape gets an `interface`/`type` (`pioneer/no-inline-return-types`),
  and types are declared or imported, never derived with `ReturnType`/`Parameters`/`InstanceType`
  (`pioneer/no-derived-types`).
- No bare `string`/`number` in domain or rules code (`libs/*/domain`, `libs/rules/sdk`;
  `pioneer/no-primitive-domain-types`). Ids and quantities are Zod brands (`CharacterId`, `Feet`, `Level`,
  `Milliseconds`); closed sets are const objects (`Attribute`, `DamageType`, `ProblemType`). Build a brand with
  `Brand.parse(...)`, never `as`.
- A brand carries the unit, so names don't repeat it: `REVERT_WINDOW: Milliseconds`, `speed: Feet`.
  `const NAME = Brand.parse(5000)` is a named constant (`pioneer/no-magic-numbers`).
- Text is a message key in the `en` bundle (`src/i18n/en.json`), spelled out in full: never build a key at
  runtime (`'character.attribute.' + id`); map to full keys in a const object instead. Templates may not hold
  literal copy (`pioneer/no-literal-text`), and `bun run check:messages` fails on missing or unused keys.
- User content (characters, campaigns, homebrew packs) is archived, never deleted: `archived_at`, `archive`/`restore`, no
  `.delete()` on its tables (`pioneer/no-archivable-delete`; ADR-0062). Say "archived", not "deleted".
- Project rules oxlint lacks go in `tools/oxlint/pioneer-plugin.ts` (TypeScript) or `tools/eslint/` (templates).
