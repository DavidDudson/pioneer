---
name: reimport
description: Bring the rules a translator now covers into the committed Foundry packs without replacing them. Use when the user says "reimport", "re-import <pack>", "run content-import again", or after a translator change that needs a pack's backlog answered.
argument-hint: '<pack> [book] <RuleKey>[,<RuleKey>...]'
---

# Re-import a pack: apply rules only

`just content-import` never replaces a committed pack (ADR-0031: the committed JSON is the source of truth, and
later hand corrections to it stand). A run that writes needs `--apply-rules <Key>[,<Key>...]`; `--dry-run` alone only
reports. For each entry whose backlog lists a `rule` gap of one of the keys, the import appends the rules of those
keys it now translates (after the entry's own, never repeating one it holds) and clears the gaps they answer. Nothing
else in the entry changes, so descriptions, hand-fixed rules, `dismiss` flags and prerequisite predicates are safe.

## Steps

1. Clean tree on the branch (`overbridge status`). Run everything in the devshell (`overbridge shell pioneer -- <cmd>`).
2. Name the keys the translator change covers: the element it translates, and the elements that read what it
   translates (a `ChoiceSet` and the `Resistance`, `FlatModifier` rules that read its pick).
3. Dry run: `just content-import-dry-run --pack <pack> --book <book>` (an Nx target, so a repeat run is a
   cache hit). Read the counts.
4. Apply, pack by pack: `just content-import --pack <pack> --book <book> --apply-rules <Keys>`. It rewrites only the
   entry files that gained rules and `content/import/<pack>.json`.
5. Review `git diff --stat` and spot-check entries: only appended rules and cleared backlog gaps should differ.
6. Check: `bunx nx run rules-catalog:test`; DB tests need `just db-up`. Commit `feat(content): ...` stating the keys
   and what they brought in.

## Vocabulary descriptions

`just content-import --pack <pack> --book <book> --apply-descriptions trait` fills the empty `description` of the
committed vocabulary entries of that kind (`imported/<pack>/trait.json`) from the pinned release, and replaces the
pack's `missing-description` backlog items with the ones the import still has. Filled descriptions are never
overwritten. Run it per pack after the importer learns to read a kind's descriptions; a second run changes nothing.
A pack whose book selects no entries (a pre-remaster book without a `legacy` flag in `books.json`, such as `ancestry-guide`)
cannot be reached: selection skips every entry as `legacy`. Fill its descriptions by hand from the pin's
`PF2E.TraitDescription<Bactrian>` lang keys, or flag the book. Review that `git diff` shows
descriptions and `missing-description` items only.

## Description enrichers

`just content-import --pack <pack> --book <book> --apply-enrichers` re-reads each committed description from the pinned
release and replaces the inline runs the import now builds with more enrichers (a damage roll, check, template or link
that used to be dropped) with the import's run, in the file's own text. It swaps each entry's `enricher` backlog gaps for
the import's, so the ones now mapped or dropped on purpose leave. A run is replaced only when it differs from the
import's by those enrichers alone; a description fixed by hand any other way is skipped whole and named. Check
`outcomes` are left to `--apply-outcomes`. Run it per pack after a change to the enricher translators; a second run
changes nothing.

## Check outcomes

`just content-import --pack <pack> --book <book> --apply-outcomes` takes the per-degree outcomes the import builds for a
non-basic check and adds them to the same check in the committed description, in the file's own text. It names the
descriptions it skips because they were fixed by hand. Run it per pack after a change to `check-outcomes.ts`; a second
run changes nothing. Review that `git diff` shows added `outcomes` only (reflowed lines of a touched check aside).

## Entries left out until a translator change

`just content-import --pack <pack> --book <book> --append-entries` adds the entries the committed backlog lists with a
`leftOut` that the import now translates, and swaps their backlog items for the import's. Committed entries are written
as they are (key order included) and every other backlog item stays. Run it after a translator change that clears a
`no-kind-data` or `unresolved-reference` left-out; the dry run's "Left out of the pack" count shows what it will add.

A pack the import has not committed yet is a story of its own: the importer cannot create it here.

## References the import now resolves

`just content-import --pack <pack> --book <book> --apply-references archetype,ancestry` sets the reference a committed
entry lacks (a feat's `archetype`, a heritage's `ancestry`) when its backlog lists an `unresolved-reference` gap on
that field and the import now resolves it, then clears the gap. With `archetype` it also adds the archetypes the import
now builds and the pack lacks (their backlog items come from the import).
A feat the import cannot resolve (no page of the Archetypes journal links it) takes the archetype of the dedication its
prerequisites name, looked up among the committed archetypes of every pack (a reprint takes the remastered book's); the
run lists the feats whose dedication or archetype is in no pack. Fields the entry already holds, and
everything else, stay as committed. A second run changes nothing. Review that `git diff` shows added
`archetype`/`ancestry` fields, new archetype entries and cleared gaps only.

## Gaps the import no longer reports

`just content-import --pack <pack> --book <book> --apply-gaps markup,text` drops the `markup` and `text` gaps of a
committed pack's backlog that the import no longer reports for the same entry. Both are text the import kept or left
out, never text missing from an entry, so no entry file changes: only `content/import/<pack>.json`. Run it per pack
after a converter or lang change, and review that `git diff` shows removed gaps only. A second run changes nothing.
