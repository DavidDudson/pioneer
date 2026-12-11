# Familiar content catalogue

Spike [#2047 spike(content): catalogue every feat, item and spell touching a
familiar](https://github.com/DavidDudson/pioneer/issues/2047).
Generated from `content/packs/*/*.json` on 2026-12-11. Rules text is in [familiars.md](familiars.md); this page
lists the content and what each story must do with it.

## Method

Every pack entry whose name or description contains "familiar" was read, bar the `... Weapon Familiarity` feats.
That is 513 entries. 109 have "familiar" in the name (88 distinct kind and name pairs, listed below);
the rest only mention one (feat 113, action 104, class-feature 64, class 2, effect 8, equipment 14, spell 18, creature
53, ritual 2, archetype 8, deity 9, background 2, heritage 2, weapon 3, consumable 2). A mention is a creature, deity
or spell that happens
to name a familiar and needs no work; the mentioning feats and class features are checked when their own story is
built.

Categories: **grants** (gives the character a familiar), **modifies** (changes the familiar or its count),
**requires** (needs a live familiar), **lifecycle** (changes where it is), **familiar ability** (a pick from the
daily list), **mentions**.

## Catalogue

| Entry                                 | Kind          | Level | Packs                                 | Rule elements | Rules    | Category         | Story                                             |
| ------------------------------------- | ------------- | ----- | ------------------------------------- | ------------- | -------- | ---------------- | ------------------------------------------------- |
| Effect: Familiar of Balanced Luck     | effect        | 0     | player-core                           | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Effect: Familiar of Bolstering Aid    | effect        | 1     | divine-mysteries                      | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Effect: Familiar of Keen Senses       | effect        | 1     | player-core                           | yes           | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Effect: Familiar of Restored Spirit   | effect        | 0     | player-core                           | yes           | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Balanced Luck             | action        | -     | player-core                           | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Bolstering Aid            | action        | -     | divine-mysteries                      | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Enticing Negotiation      | action        | -     | divine-mysteries                      | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Flowing Script            | action        | -     | player-core                           | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Freezing Rime             | action        | -     | player-core                           | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Insightful Observation    | action        | -     | rival-academies                       | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Keen Senses               | action        | -     | player-core                           | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Nimble Flight             | action        | -     | howl-of-the-wild                      | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Obscuring Snowfall        | action        | -     | divine-mysteries                      | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Ongoing Misery            | action        | -     | player-core                           | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Overwhelming Tides        | action        | -     | howl-of-the-wild                      | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Paired Perplexity         | action        | -     | divine-mysteries                      | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Parasitic Might           | action        | -     | howl-of-the-wild                      | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Restored Spirit           | action        | -     | player-core                           | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Stalking Night            | action        | -     | player-core                           | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Familiar of Swarm's Heart             | action        | -     | divine-mysteries                      | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Restorative Familiar                  | action        | -     | player-core                           | no            | remaster | familiar ability | #2057 / #2059 (ability, shipped as content marks) |
| Absorb Familiar                       | action        | -     | player-core                           | no            | remaster | lifecycle        | #2077 / #2079                                     |
| Familiar Focus                        | action        | -     | core-rulebook, player-core            | no            | remaster | lifecycle        | #2077 / #2079                                     |
| Recall Familiar                       | action        | -     | player-core                           | no            | remaster | lifecycle        | #2077 / #2079                                     |
| Familiar                              | feat          | 1     | core-rulebook, player-core            | no            | remaster | grants           | #2081 / #2082                                     |
| Familiar (Witch)                      | class-feature | 1     | advanced-players-guide, player-core   | no            | remaster | grants           | #2081 / #2082                                     |
| Familiar Master Dedication            | feat          | 2     | advanced-players-guide, player-core-2 | yes           | remaster | grants           | #2081 / #2082                                     |
| Familiar Sage Dedication              | feat          | 4     | tian-xia-character-guide              | yes           | remaster | grants           | #2081 / #2082                                     |
| Enhanced Familiar                     | feat          | 2     | advanced-players-guide, player-core   | no            | remaster | modifies         | #2083                                             |
| Enhanced Glyph Familiar               | feat          | 2     | impossible-magic                      | no            | remaster | modifies         | #2083                                             |
| Enhanced Psychopomp Familiar          | feat          | 8     | book-of-the-dead                      | no            | legacy   | modifies         | #2083                                             |
| Enhanced Undead Familiar              | feat          | 2     | impossible-magic                      | no            | remaster | modifies         | #2083                                             |
| Improved Familiar (Familiar Master)   | feat          | 6     | advanced-players-guide, player-core-2 | no            | remaster | modifies         | #2083                                             |
| Improved Familiar (Witch)             | feat          | 4     | advanced-players-guide                | no            | legacy   | modifies         | #2083                                             |
| Improved Familiar Attunement          | class-feature | 1     | core-rulebook, player-core            | yes           | remaster | modifies         | #2083                                             |
| Incredible Familiar                   | feat          | 8     | player-core                           | no            | remaster | modifies         | #2083                                             |
| Incredible Familiar (Animist)         | feat          | 10    | war-of-immortals                      | no            | remaster | modifies         | #2083                                             |
| Incredible Familiar (Familiar Master) | feat          | 10    | advanced-players-guide, player-core-2 | no            | remaster | modifies         | #2083                                             |
| Incredible Familiar (Thaumaturge)     | feat          | 8     | dark-archive                          | no            | legacy   | modifies         | #2083                                             |
| Incredible Familiar (Witch)           | feat          | 8     | advanced-players-guide                | no            | legacy   | modifies         | #2083                                             |
| Leshy Familiar                        | feat          | 1     | core-rulebook, player-core            | no            | remaster | grants           | #2085                                             |
| Leshy Familiar Secrets                | feat          | 4     | advanced-players-guide, player-core   | no            | remaster | grants           | #2085                                             |
| Familiar Master                       | archetype     | -     | advanced-players-guide, player-core-2 | no            | remaster | grants           | #2086                                             |
| Familiar Sage                         | archetype     | -     | tian-xia-character-guide              | no            | remaster | grants           | #2087                                             |
| Adaptive Mask Familiar                | feat          | 6     | character-guide                       | no            | remaster | modifies         | #2088                                             |
| Alchemical Familiar                   | feat          | 1     | core-rulebook, player-core-2          | no            | remaster | modifies         | #2088                                             |
| Create Familiar Fulu                  | action        | -     | tian-xia-character-guide              | no            | remaster | modifies         | #2088                                             |
| Draconic Familiar                     | feat          | 6     | draconic-codex                        | no            | remaster | modifies         | #2088                                             |
| Elemental Familiar                    | feat          | 4     | rage-of-elements                      | no            | remaster | modifies         | #2088                                             |
| Elemental Familiar (Air)              | action        | -     | rage-of-elements                      | yes           | remaster | modifies         | #2088                                             |
| Elemental Familiar (Earth)            | action        | -     | rage-of-elements                      | yes           | remaster | modifies         | #2088                                             |
| Elemental Familiar (Fire)             | action        | -     | rage-of-elements                      | yes           | remaster | modifies         | #2088                                             |
| Elemental Familiar (Kineticist)       | feat          | 1     | rage-of-elements                      | no            | remaster | modifies         | #2088                                             |
| Elemental Familiar (Metal)            | action        | -     | rage-of-elements                      | yes           | remaster | modifies         | #2088                                             |
| Elemental Familiar (Water)            | action        | -     | rage-of-elements                      | yes           | remaster | modifies         | #2088                                             |
| Elemental Familiar (Wood)             | action        | -     | rage-of-elements                      | yes           | remaster | modifies         | #2088                                             |
| Emissary Familiar                     | feat          | 4     | divine-mysteries                      | yes           | remaster | modifies         | #2088                                             |
| Fulu Familiar                         | feat          | 6     | tian-xia-character-guide              | yes           | remaster | modifies         | #2088                                             |
| Glyph Familiar                        | feat          | 1     | impossible-magic                      | no            | remaster | modifies         | #2088                                             |
| Hyena Familiar                        | feat          | 1     | player-core-2                         | no            | remaster | modifies         | #2088                                             |
| Mask Familiar                         | feat          | 4     | character-guide                       | no            | remaster | modifies         | #2088                                             |
| Mutable Familiar                      | feat          | 8     | advanced-players-guide, player-core-2 | no            | remaster | modifies         | #2088                                             |
| Psychopomp Familiar                   | feat          | 4     | book-of-the-dead                      | no            | legacy   | modifies         | #2088                                             |
| Rat Familiar                          | feat          | 1     | advanced-players-guide, player-core-2 | no            | remaster | modifies         | #2088                                             |
| Spirit Familiar (Animist)             | feat          | 1     | war-of-immortals                      | no            | remaster | modifies         | #2088                                             |
| Spirit Familiar (Witch)               | feat          | 8     | player-core                           | no            | remaster | modifies         | #2088                                             |
| Stitched Familiar                     | feat          | 8     | player-core                           | no            | remaster | modifies         | #2088                                             |
| Undead Familiar                       | feat          | 1     | impossible-magic                      | no            | remaster | modifies         | #2088                                             |
| Effect: Familiar's Resolve            | effect        | 0     | tian-xia-character-guide              | yes           | remaster | modifies         | #2089                                             |
| Familiar Conduit                      | feat          | 4     | advanced-players-guide, player-core-2 | no            | remaster | modifies         | #2089                                             |
| Familiar Foe                          | feat          | 4     | knights-of-lastwall                   | no            | remaster | modifies         | #2089                                             |
| Familiar Mascot                       | feat          | 4     | advanced-players-guide, player-core-2 | no            | remaster | modifies         | #2089                                             |
| Familiar Oddities                     | feat          | 2     | dark-archive, dark-archive-remastered | yes           | remaster | modifies         | #2089                                             |
| Familiar Ritualist                    | feat          | 8     | tian-xia-character-guide              | no            | remaster | modifies         | #2089                                             |
| Familiar's Eyes                       | feat          | 12    | advanced-players-guide                | no            | legacy   | modifies         | #2089                                             |
| Familiar's Language                   | feat          | 2     | advanced-players-guide, player-core   | no            | remaster | modifies         | #2089                                             |
| Familiar's Resolve                    | feat          | 6     | tian-xia-character-guide              | yes           | remaster | modifies         | #2089                                             |
| Fearsome Familiar                     | feat          | 6     | rage-of-elements                      | no            | remaster | modifies         | #2089                                             |
| You Seem Somewhat Familiar            | feat          | 9     | season-of-ghosts                      | yes           | remaster | modifies         | #2089                                             |
| Familiar Morsel                       | consumable    | 5     | treasure-vault                        | no            | remaster | requires         | #2090                                             |
| Familiar Tattoo                       | equipment     | 3     | impossible-magic, secrets-of-magic    | no            | remaster | requires         | #2090                                             |
| Familiar's Call                       | spell         | 3     | impossible-magic                      | no            | remaster | modifies         | #2091                                             |
| Familiar's Face                       | spell         | 3     | advanced-players-guide, player-core-2 | no            | remaster | modifies         | #2091                                             |
| Familiar's Resurrection               | spell         | 2     | impossible-magic                      | no            | remaster | modifies         | #2091                                             |
| Phase Familiar                        | spell         | 1     | player-core                           | no            | remaster | modifies         | #2091                                             |
| Spell Effect: Phase Familiar          | effect        | 1     | advanced-players-guide, player-core   | yes           | remaster | modifies         | #2091                                             |
| (Lich) Familiar Soul                  | action        | -     | book-of-the-dead                      | no            | legacy   | mentions         | unassigned                                        |
| Familiar Shadow                       | creature      | 4     | monster-core                          | no            | remaster | mentions         | unassigned                                        |

## Decisions

1. **What touches a familiar.** The 88 entries above, of which
   43 are feats. Grants come from one feat (Familiar), one class
   feature (Familiar (Witch)) and two archetype dedications; everything else changes the familiar's count, form,
   abilities or senses. **Reason.** The catalogue is the filter result, and each row is assigned to one story.
1. **Rule elements and engine support.** 18 of the 88 entries carry rule elements today:
   Spell Effect: Phase Familiar, Familiar Master Dedication, Improved Familiar Attunement, Familiar Oddities,
   Emissary Familiar, Effect: Familiar of Keen Senses, Effect: Familiar of Restored Spirit, Elemental Familiar
   (Air), Elemental Familiar (Earth), Elemental Familiar (Fire), Elemental Familiar (Metal), Elemental Familiar
   (Water), Elemental Familiar (Wood), You Seem Somewhat Familiar, Effect: Familiar's Resolve, Familiar Sage
   Dedication, Familiar's Resolve, Fulu Familiar. The rest have none. The ability count needs none: it reads the
   `feat:enhanced-familiar` and `feat:incredible-familiar` roll options and the witch class option
   (`familiar-abilities.ts`). The `self:has-familiar` predicate exists and the dedications use it.
   **Missing engine support:** nothing grants a familiar yet, so the Familiar feat and the witch feature have no rule
   element to carry. [#2051 feat(builder): choose the familiar's form and
   name](https://github.com/DavidDudson/pioneer/issues/2051) must land first.
   **Reason.** A grant needs a slot to name (`grantedBy`), which that story adds.
1. **Legacy books.** 7 entries exist only in legacy packs: Familiar's Eyes, Improved Familiar (Witch), Incredible
   Familiar (Witch), (Lich) Familiar Soul, Enhanced Psychopomp Familiar, Psychopomp Familiar, Incredible Familiar
   (Thaumaturge).
   Per [familiars.md section 4](familiars.md), they are added only where no remaster entry covers the rule. The
   remaster entry wins where both exist (Familiar, Enhanced Familiar, Leshy Familiar, Familiar Master). Each
   legacy-only row is built last in the story named in its Story column.
   **Reason.** One edition per rule path keeps the engine small.
1. **Stories.** Build in this order, each one PR:
   - [#2051](https://github.com/DavidDudson/pioneer/issues/2051) choose form and name, the root of every grant.
   - [#2082](https://github.com/DavidDudson/pioneer/issues/2082) the Familiar feat and class grants, then
     [#2081](https://github.com/DavidDudson/pioneer/issues/2081) the witch feature.
   - [#2083](https://github.com/DavidDudson/pioneer/issues/2083) and
     [#2084](https://github.com/DavidDudson/pioneer/issues/2084): count and threshold changes.
   - [#2088](https://github.com/DavidDudson/pioneer/issues/2088),
     [#2089](https://github.com/DavidDudson/pioneer/issues/2089) and
     [#2085](https://github.com/DavidDudson/pioneer/issues/2085): forms, eyes and the leshy.
   - [#2086](https://github.com/DavidDudson/pioneer/issues/2086) and
     [#2087](https://github.com/DavidDudson/pioneer/issues/2087): the archetypes.
   - [#2090](https://github.com/DavidDudson/pioneer/issues/2090) items and
     [#2091](https://github.com/DavidDudson/pioneer/issues/2091) spells, then
     [#2092](https://github.com/DavidDudson/pioneer/issues/2092) apparitions and
     [#2079](https://github.com/DavidDudson/pioneer/issues/2079), whose tattoo and apparition dependents need them.

## Story corrections

- [#2083](https://github.com/DavidDudson/pioneer/issues/2083): the Enhanced and Incredible counts shipped with `familiarAbilities`. Improved Familiar
  (Familiar Master) and (Witch) do not change the count: they lower the abilities a specific familiar costs by
  two. Narrow the story to that threshold and the Incredible variants that set a base of six.
- [#2079](https://github.com/DavidDudson/pioneer/issues/2079): master abilities already stop while the familiar is absent, absorbed or dead
  (`masterAbilityRoots`). What is left is the Familiar Tattoo and an apparition vessel, which depend on
  [#2090](https://github.com/DavidDudson/pioneer/issues/2090) and [#2092](https://github.com/DavidDudson/pioneer/issues/2092); block it on both.
- (Lich) Familiar Soul and Familiar Shadow are creatures, not player familiars. No work.
