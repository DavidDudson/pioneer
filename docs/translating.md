# Translating Pioneer

How to add or fix a translation of the app's own text (menus, buttons, messages). Rules text, feats, spells and items
are content, not messages: they arrive through the content translation import (ADR-0009) and are not covered here.
The decisions behind this guide are in [ADR-0084](adr/0084-first-ui-languages-and-translation-workflow.md); the
English wording rules are in the [voice and tone guide](voice-and-tone.md).

## How to submit

Translators open ordinary pull requests against the catalog files. You need a GitHub account and a text editor; there
is no translation platform to join. Edit the `<locale>.json` files, run the checks below and open the PR. A locale
becomes `reviewed` through a PR that names the native speaker who read it.

## How catalogs are laid out

Every message scope keeps one catalog per locale beside its English source:

```text
libs/identity/feature/src/i18n/en.json   source, written by developers
libs/identity/feature/src/i18n/de.json   a translation, same shape
```

- `en.json` is the source. Never edit it to translate; change wording there only in a feature PR.
- A scope is the library that owns the catalog (`identity`, `character`, …); the app shell has its own at
  `apps/web/src/i18n/`. Scopes load with their route, so a missing scope costs nothing until the page opens.
- A translation file is plain JSON with the same keys, nesting and order as `en.json`.
- An empty string means "not translated yet": the app shows the English text for that key, never the key or a blank.
  A key missing from a translation falls back to English the same way, one key at a time.
- Do not rename, add or remove keys in a translation file. `bun run i18n:extract` keeps every catalog in step with
  `en.json`: it keeps your translations, adds new messages as empty strings and drops removed ones.

## Add a locale

1. Seed the catalogs: `bun run i18n:extract <locale>` (for example `bun run i18n:extract es`). It writes
   `<locale>.json` beside every `en.json`, all empty.
2. Translate. The shell, `identity` and `character` scopes must be 100% translated before the locale is added; any
   other scope may be partial.
3. Add the locale to `Locale` (`libs/shared/kernel/src/locale.ts`), register it in `LOCALE_STATUS`
   (`libs/shared/kernel/src/locale-status.ts`) as `machine-draft`, and wire its loaders where the other locales are.
4. Run `bun run check:messages`. It fails on invalid ICU, a parameter dropped or invented, a stale key, and a
   shipped locale whose core scopes are incomplete. A message not translated yet is a coverage figure, not a failure.
5. Open the PR. Only primary language tags ship (`de`, `fr`); a regional tag such as `pt-BR` is its own locale only
   when its text differs, and its catalog then holds the differences only.

## ICU basics

Messages use ICU MessageFormat. Text in `{braces}` is code: keep it, and translate only the words around it.

- **Parameter:** `"Level {level}"`. Keep the name exactly; you may move it ("{level}. Stufe").
- **Plural:** `"{count, plural, one {# feat} other {# feats}}"`. Write the categories your language has (CLDR): German
  `one other`; French `one many other` (0 and 1 are `one`); Polish `one few many other`; Japanese `other` only.
  `#` is the number. Always keep `other`.
- **Select:** `"{kind, select, feat {…} spell {…} other {…}}"`. Keep the keys (`feat`, `spell`); translate what is
  inside the braces. Always keep `other`.
- **Ordinal:** `"{rank, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}"`. Use your language's ordinal
  form, which may need only `other` ("{rank}.").
- A literal apostrophe or brace needs quoting: `'{` and `''`.

Numbers, dates, lists and distances are not in the catalog: the app formats them for the locale, so do not type them.

## Tone and terminology

- Follow the voice of the English text: plain, calm, short sentences, active verbs; a table-mate who knows the rules.
  Use the form of address your language's tabletop rulebooks use, and the same one everywhere.
- Buttons start with a verb. Errors say what happened and what to do next.
- Say "archived" for user content, never "deleted" (ADR-0062).
- Rules terms (Hit Points, Focus Points, Shield Block, conditions, …) take the publisher's official translation where
  one exists. See the [glossary](translation-glossary.md). Where none exists, keep the English term rather than
  invent one, and say so in the PR.
- Capitalise as your language does. English sentence case is not a rule for other languages.
- Leave a word untranslated only when it is a name (Pioneer, Pathfinder) or a dice expression (`2d6`).

## Preview with the pseudo-locale

A development build shows English text accented and about 40% longer on `?pseudo-locale`
(for example `http://localhost:4200/?pseudo-locale`). Use it to find text that is not in a message and layouts that
break on long words; German text is often that long. It is not a language: no picker lists it, and production builds
do not know it. To read your own translation, set the language at `/account/settings`.

## Before you open the PR

- `bun run check:messages` passes.
- You ran the app in your language and checked the screens you changed for truncated or overflowing text.
- Terms follow the glossary, or the PR says why not.
