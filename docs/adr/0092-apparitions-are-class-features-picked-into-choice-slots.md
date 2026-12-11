# 0092. Apparitions are class features an Animist picks into choice slots

- Status: Proposed
- Date: 2026-11-29

## Context

An Animist attunes to apparitions in its daily preparations and picks one as its primary: two at 1st level, a third
with Third Apparition and a fourth with Fourth Apparition (War of Immortals, Animist). Each attuned apparition gives
two Lore skills, a repertoire of spells (a cantrip and one spell of each rank to 6th, in the "Animist Apparition"
spontaneous entry), and, for the primary one, a vessel focus spell. The Third and Fourth Apparition features add a Focus
Point each (the pool holds at most 3).

Foundry (pf2e 8.6.0) has the 11 apparitions as class features (feats with the `animist-apparition` tag and `animist`
trait, in `classfeatures`), with empty `rules`: the Lores and spells are in the description (`Apparition Skills`,
`Apparition Spells`), and Third and Fourth Apparition carry an `ActiveEffectLike` on `system.resources.focus.max`.
They are not legacy and no older release has more. Our `war-of-immortals` pack already imports all 11 as
`class-feature` entries with `rules: []`. Archives of Nethys lists them under the type `Apparitions`, which
`MISSING_KIND_TYPES` counts as a missing kind, but it holds nothing Foundry lacks.

Briar Rose's export has no apparition names, but her Lores identify them: Architecture and Engineering are Crafter in
the Vault's, Farming and Herbalism Custodian of Groves and Gardens', and Circus and Fortune-Telling Reveler in Lost
Glee's (Fortune-Telling is shared with Echo of Lost Moments and Impostor in Hidden Places, so Circus decides it). Her
"Animist Apparition" entry (21 spells) agrees: Mending, Knock, Creation and Wall of Metal are Crafter's. Those six Lores
are at expert and take every skill slot (#1589), which is why her trained skills read as untrained.

Alternatives:

- **A new content kind, `apparition`**, hand-authored from Archives of Nethys. Foundry already has the text, and every
  Pioneer feature that grants a choice is a class feature with rule elements; a kind would need its own importer,
  catalog, picker and pack, to say what a class feature already says.
- **An actor flag or a play-state toggle**, as for a stance. An apparition changes the sheet (skills, spells, focus
  pool), and the sheet derives from stored inputs (ADR-0004), so the pick belongs with the character's other choices.
- **`GrantItem` of the chosen apparition.** The pick is repeated each day and must stay one of N, which a choice slot
  already gives; a granted item is not a choice (ADR-0044).

## Decision

- An apparition stays a `class-feature` entry. No new kind: `Apparitions` leaves `MISSING_KIND_TYPES` once the
  `animist-apparition` features carry their rule elements.
- Attunement is a choice slot per apparition, as a druid's order is: a `ChoiceSet` offering the 11 apparitions (those
  tagged `animist-apparition`) the character has not attuned to, and a `GrantItem` of the pick. Apparition Attunement
  gives two slots, Third Apparition a third and Fourth Apparition a fourth. Re-attuning is picking again: the picks are
  stored inputs, so a new day is an edit, not a new kind of state.
- The primary apparition is a separate `ChoiceSet` (`apparition-primary`) over the apparitions the character has attuned
  to, so a Refocus that changes it is a pick like any other and grants nothing itself.
- What an apparition gives is rule elements on its own class feature, which the grant brings in: a `Proficiency` per
  Lore, `RepertoireSpells` for the entry `animist-apparition` (ADR-0062), and a `FocusSpells` for its vessel spell,
  gated on `apparition-primary:<slug>` so only the primary's counts (ADR-0050).
- Third and Fourth Apparition add their slot and a `FocusPool` of 1 on the animist's focus entry: only the primary's
  vessel spell is a focus spell, so the pool the spells give is 1 and the two later points come from no spell
  (ADR-0050). The pool is 1 at 1st level, 2 at 7th and 3 at 15th. Foundry's `ActiveEffectLike` on `focus.max` is dropped.
- The importer reads the Lores and spells from each apparition's description and the vessel spell from its Foundry
  link, and the rules come from the backlog (ADR-0031), so the structure is added to the committed pack and nothing is
  retyped.

## Consequences

- #2519 adds the slots and the Lore `Proficiency`, #2520 the Animist and Animist Apparition entries with
  `RepertoireSpells`, #2521 the `FocusSpells` and the focus pool; each is one slice of this model.
- Briar Rose's Lores taking the skill slots is the Lore grants being counted against them. #2519 decides whether an
  apparition's Lore costs a slot (it should not: the book grants it) and the import's expected skills follow.
- The pool-spell and repertoire-count work (ADR-0062, ADR-0063) is reused, so the only new element is
  `FocusPool`, beside the apparition roll options.
- Pathbuilder lists the vessel spell of every attuned apparition, but only the primary's can be cast (Apparition
  Attunement: "your primary attuned apparition can use your body as a conduit"), so the importer treats the others as
  expected and reports no gap for them (#2881).
- Every apparition spell is a signature spell: Animist & Apparition Spellcasting carries `SignatureSpells` with `every`
  for the `animist-apparition` entry (ADR-0047), so any of them heightens freely and there are no signature slots (#2879).
- Variants an apparition's text mentions (the Dark Tapestry Lurker) stay text on the same feature, not modelled.
- The Foundry export (roadmap) writes no attunement; Foundry players pick their apparitions by hand.
