# Voice and tone

How Pioneer's words read. It applies to every string in an `en` bundle (`src/i18n/en.json` in each library) and to
anything else a user reads: button labels, errors, empty states, hints, headings. The text lives in message keys, never
in a template (ADR-0009), so a rule here is a rule for a value in `en.json`.

Translators: see the [translator guide](translating.md), which builds on this one.

The voice is plain and calm: a table-mate who knows the rules and does not perform. Short sentences, active verbs, no
decoration. Each rule below has a line the app already uses (**Good**) and a line to avoid (**Avoid**). Where an
**Avoid** line is one the app still carries, its key is named so it can be fixed.

## Sentence case

Headings, labels, buttons, menu items and column titles use sentence case: the first word and proper nouns are
capitalised, nothing else.

- **Good:** `"Create character"` (`character.createCharacter`), `"Roll options the character has"`
  (`play.rollOptionsHeading`).
- **Avoid:** `"Content Browser"` (`content.browser`) and `"Proficiency Without Level"` (`play.withoutLevel`). Neither
  is a rules term, so the capitals are title case; write `"Content browser"` and `"Proficiency without level"`.

## Rules terms keep their official casing

A name the Pathfinder remaster capitalises stays capitalised, in any position: attributes, proficiency ranks, actions,
conditions, named features, sourcebook and setting names. Everything around it is sentence case. When unsure, match
Archives of Nethys, which is the reference the content import follows.

- **Good:** `"Hit Points"`, `"Focus Points"`, `"Hero Points"`, `"Shield Block"` (`character.*`), and a sentence that
  holds one: `"Automatic Bonus Progression is on: potency and resilient runes add nothing"`.
- **Avoid:** lowercasing one for consistency (`"hit points"` in a label). A rules term is capitalised because the book
  does, not because of where it sits.

## Buttons start with a verb

A button or link that does something says what, verb first, and names its object when the page has more than one. No
`Yes` / `No` / `OK` / `Submit`: the label is the outcome.

- **Good:** `"Create character"`, `"Archive {name}"` (`campaign.archive`), `"Continue with Google"`,
  `"Show archived"`, `"Open in browser"`.
- **Avoid:** `"Yes"`, `"OK"` or `"Submit"` as a button: a confirm repeats the action (`"Archive"`) instead. The
  property table's `"Yes"` / `"No"` (`frontier.property.bool.*`) are values shown in a cell, not buttons.

Navigation items and tabs are nouns (`"Characters"`, `"Settings"`); they take you somewhere rather than do something.

## Errors say what happened and what to do next

Two parts, in order: what failed, in the user's terms, then the next step they can take. Name the thing
(`the campaign`, `the link`), not the layer (`the request`, `the server`). If nothing is lost, say so. If there is no
next step the user can take, say how to recover (`Reload the page`).

- **Good:** `"Could not create the campaign. Try again."` (`campaign.createFailed`), `"Could not copy. Select the link
and copy it instead."` (`campaign.copyFailed`), `"Could not send your report. Nothing was lost; try again."`
  (`identity.*.failed`), `"The core rules pack did not load, so roll options cannot be read. Reload the page to retry."`
  (`play.coreRulesFailed`).
- **Avoid:** `"Error"` (`play.rules.statisticFailed`): it says neither what nor what next. Also `"Something went wrong"`
  with nothing after it, `"Invalid input"`, and `"Failed"`.

No blame (`You entered…`), no `Please`, no exclamation marks, no humour: a person reading an error is already
annoyed.

## Empty states say why it is empty and offer the next step

An empty list or search names what is missing and why it is empty, then points at the action that fills it. A search that
finds nothing says what was searched on and how to widen it. Use `fr-empty-state` (title, description, action), not a
bare muted line.

- **Good:** `"No characters yet."` with `"Use Create character to get started."` (`character.empty`, `character.emptyHint`);
  `"No campaigns yet. Create one to start a party."` (`campaign.empty`); `"No entry matches those words and filters.
Try fewer words, or clear a filter."` (`content.*.searchEmptyDescription`).
- **Avoid:** a bare `"No overrides"` or `"No custom effects"` as the whole state, when nothing says why or how to add
  one. Keep the title short, but give the hint (`character.*.emptyHint` does).

An empty state is not an error: no `Could not`, no danger tone.

## Archived, never deleted

User content (characters, campaigns, homebrew packs) is archived, never deleted (ADR-0062). The word is _archived_ in
labels, confirmations, errors, and a message key's name. Not `deleted`, `removed` or `gone`. The same goes for the
promise: say what the user can do afterwards (`Restore`).

- **Good:** `"Archive {name}"`, `"Archived"`, `"Show archived"`, `"Nothing is archived."`, `"Could not archive it. Try
again."` (`homebrew.*`).
- **Avoid:** `"Delete {name}"` and `"This cannot be undone"` for user content. Something that is truly removed
  (a member from a party, an invite link, a roll option) is `Remove` / `Revoke`, because that is what happens to it.

## No exclamation marks, no humour in errors

Warm is fine; excited is not. No exclamation marks in a label, hint, error, empty state or confirmation. Errors, warnings
and anything about lost or blocked work carry no jokes, puns or personality.

- **Good:** `"Saved"`, `"Done"`, `"Nothing matches."`
- **Avoid:** `"Oops!"`, `"Uh oh, something broke"`, `"Success!"`.

One exception: the text of a dice result may use the game's own exclamation. `"Natural 20!"` and `"Natural 1!"`
(`play.dice.*`) report a roll, not a user's state, and the table says them aloud.

## Small things

- **Say the thing, not the UI.** `"Pick it again to retry"`, not `"Click the dropdown to retry"`.
- **Plain words.** `Use`, not `utilise`; `Try again`, not `Re-attempt the operation`.
- **Numbers and plurals use ICU.** `"{count, plural, one {# pack} other {# packs}}"`, never `"pack(s)"`.
- **Present tense, second person when addressing the user** (`your characters`), no `we` unless the product is speaking
  as itself (`We could not…` is avoided; `Could not…` is the house form).
- **One term per idea.** A campaign has a party; do not alternate `party`, `group` and `team`.

## Adding a string

1. Add the key to the `en` bundle of the library that owns the template, spelled out in full (never built at runtime).
2. Check it against this page: case, verb, error shape, empty shape, `archived`.
3. `bun run check:messages` must pass.
