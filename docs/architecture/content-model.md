# Content model

Content is everything the rules define: traits, statistics, conditions, actions, ancestries, heritages,
backgrounds, classes and their features, feats, spells, equipment, runes, deities, languages, creatures. It is data
in the database, never code.

## Content entry

Every entry, of every kind, shares one envelope. Kind-specific data hangs off it with its own zod schema.

```ts
interface ContentEntry<K extends ContentKind> {
  id: ContentId; // UUIDv5 of `<pack>/<slug>`
  pack: PackId;
  kind: K;
  slug: EntrySlug; // `<kind>:<name>` (`ancestry:human`), permanent once published (ADR-0034)
  name: string;
  level?: number; // 0 to 30; a creature always has one, from -1 to 25
  rarity: 'common' | 'uncommon' | 'rare' | 'unique';
  traits: readonly TraitSlug[];
  sources: readonly SourceRef[]; // at least one, see below
  description: RichText; // ORC rules text for official content, author text for homebrew
  rules: readonly RuleElement[];
  display?: DisplayHints; // e.g. feat display category override, see play-and-campaigns.md
  externalIds?: { foundry?: string; aon?: AonUrl; pathbuilder?: string };
  supersedes?: readonly ContentId[]; // remaster entry replacing a legacy one
  data: KindData[K];
}
```

`ContentEntry` in `libs/rules/sdk` (`content-entry.ts`) is this envelope as a zod schema. `kind` picks the `data`
schema from a kind registry (`KIND_DATA`, `kind-data.ts`); a kind with no schema yet is an error naming it. On top
of the field schemas it checks that `id` is UUIDv5 of `<pack>/<slug>`, that the slug names the entry's `kind`,
that there is at least one source, that traits are unique, and that `supersedes` never holds the entry's own id.
The rules playground's "Content entry" mode loads an example per registered kind. Packs are stored as entries (see
"Packs and storage"); until the registry serves entries directly, `contentPackFromFiles` (`content-pack-file.ts`)
turns them into the definitions it holds today and wraps each in `PackEntry`.

### Kinds

| Group      | Kinds                                                                                                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------- |
| Rules core | `statistic`, `trait`, `condition`, `action`, `damage-type`, `sense`, `language`, `variant-rule`                  |
| Build      | `ancestry`, `ancestry-feature`, `heritage`, `background`, `class`, `class-feature`, `feat`, `archetype`, `deity` |
| Magic      | `spell` (incl. focus spells and cantrips), `ritual`, `spellcasting-tradition`                                    |
| Equipment  | `weapon`, `armor`, `shield`, `equipment`, `consumable`, `rune`, `treasure`, `kit`                                |
| Play       | `effect` (spell and feat effects, GM effects), `environment` (underwater, darkness, extreme cold)                |
| Bestiary   | `creature` (see [Creatures](#creatures)), `hazard` (later milestone)                                             |

#### Page types that are not kinds

The content gap audit (`bun run audit:remaster`, `classifyRemasterCandidate`) sorts AoN page types with no
same-named entry. Each type is a kind to build, modelled under an existing kind, or out of scope.

| AoN page types                                                                                                   | Decision                                                                                    |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Vehicles                                                                                                         | New kind `vehicle`. Foundry vehicle actors are skipped as `unsupported-type` until it lands |
| Siege Weapons                                                                                                    | New kind `siege-weapon`                                                                     |
| Diseases, Curse, Curses, Item Curses                                                                             | New kind `disease`; a curse is a disease with the `curse` trait                             |
| Follower                                                                                                         | New kind `follower`                                                                         |
| Planes                                                                                                           | New kind `plane`                                                                            |
| Creature Adjustment                                                                                              | New kind `creature-adjustment` (elite, weak, templates)                                     |
| Familiar Abilities, Hazard, Hazards, Relic Gifts, Set Relics                                                     | Taken by [#1244](https://github.com/DavidDudson/pioneer/issues/1244)                        |
| Creature Family, Monsters                                                                                        | `creature`; a family is a trait and a creature field                                        |
| Languages, Traits, Rules                                                                                         | `language`, `trait`, `variant-rule`                                                         |
| Domains                                                                                                          | `spell` (domain and advanced domain spells); the domain is a trait on the deity             |
| Class Kits                                                                                                       | `kit`                                                                                       |
| Armor Specialization, Weapon Critical Specialization                                                             | `effect`                                                                                    |
| Animal Companion, Companions, Apparitions, Arcane Schools, Arcane Thesis, Bloodlines, Champion Causes, Doctrines | `class-feature` (a choice for the class slot)                                               |
| Druidic Orders, Eidolons, Epithets, Hunter's Edges, Hybrid Studies, Ikons, Implements, Innovations, Instincts    | `class-feature`                                                                             |
| Kineticist Element, Lessons, Methodologies, Muses, Mysteries, Patron Themes, Rackets, Research Fields            | `class-feature`                                                                             |
| Runesmith Rune, Swashbuckler Styles, Ways                                                                        | `class-feature`                                                                             |
| Class Sample Builds                                                                                              | Out of scope: guidance about building a character, not content                              |
| Foundry armies, loot and party actors                                                                            | Out of scope: not rules content a character or creature holds                               |

Each new kind is its own story (schema, importer translation, content browser entry, tests) and leaves
`MISSING_KIND_TYPES` when it lands.

Class progression (features by level, feat slots, skill increases, boosts) is data on the `class` entry, expressed
as `GrantItem` and slot-granting rule elements keyed by level, and its skill increase levels. The builder's feat and
subclass slots fall out of the engine; its boost and skill slots are the character domain's, with Player Core's default
increase schedule and rank caps by level in code ([ADR-0038](../adr/0038-skill-slots-come-from-class-data.md)).

Statistics are content too: a `statistic` entry names a selector, its domains, an actor-only base formula, and
whether it is a check or a DC (see [rules-engine.md](rules-engine.md#statistics-are-content)).

#### Rules core data

Each kind's `data` follows what Foundry pf2e stores for it, in Pioneer's words. What an entry does to statistics is
in its `rules`, not repeated in `data`; a condition's `implies` is the one exception, below. Schemas live in
`libs/rules/sdk`, registered in `kind-data.ts`.

| Kind           | `data`                                                                                                                                                                                                                                                                           |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `condition`    | `valued`; `group?`, Foundry's sheet grouping, which says nothing about stacking; `overrides`; `implies`; `recovery?`                                                                                                                                                             |
| `action`       | `cost?`; `upTo?`; `skills?`; `minimumProficiency?`; `category?`; `familiarAbility?`; `modes?`; `universal?`; `requirements?`, a predicate; `requirementsText?` and `trigger?` as rich text; `triggerEvent?`; `autoApply?`; `frequency?`; `selfEffect?`                           |
| `damage-type`  | none yet; a type's group stays in `DAMAGE_GROUP_TYPES`, as Foundry keeps it in code                                                                                                                                                                                              |
| `sense`        | `acuity?`, the acuity the sense always has; `unlimitedRange?` (darkvision)                                                                                                                                                                                                       |
| `trait`        | `appliesTo`: each kind that carries it once, from the Foundry trait list it sits in                                                                                                                                                                                              |
| `language`     | none yet; rarity is the envelope's                                                                                                                                                                                                                                               |
| `variant-rule` | `structure?`, the structural changes it needs beyond `rules` (`extraSlots` for Free Archetype, `secondClass` for Dual Class); `limits?`, the table limits it changes ([ADR-0064](../adr/0064-rule-limits-are-table-data.md)); `rules` apply to every character it is enabled for |

- `condition`: `valued` says whether it takes a value (Frightened 2) or not (Blinded). `group` is one of
  `abilities`, `attitudes`, `death`, `detection`, `senses`. `overrides` lists the conditions it replaces
  (Blinded overrides Dazzled), and is how conditions exclude each other. `overrides` and `implies` are `ContentId[]`.
  `recovery` maps a trigger
  (`rest`) to what it does to the condition: `remove` ends it, `lower` takes its value down by 1 (it ends at 0). Fatigued
  is `{ rest: remove }` and Drained `{ rest: lower }`; a pack gives a recovery condition of its own the same way. Absent
  means only an edit or its own duration ends the condition.
- `action`: `cost` is an `action-cost` glyph, absent for a passive ability. `upTo` makes the cost variable, the user
  picking how many: a count above a `one`, `two` or `three` cost, at most six, as an activity can span two turns.
  `skills` are the skills it uses, by selector (`skill:athletics`). `frequency` is `max` uses `per` turn, round,
  minute, ten minutes, hour, 24 hours, day, week, month or year. `selfEffect` is the effect it applies to
  the user, by `ContentId`. `triggerEvent` and `autoApply` are below.
- **Familiar and master abilities.** An action with Foundry's `familiar` category is picked each day from a familiar's
  or its master's abilities (familiars.md), and carries `familiarAbility: { type }`, `familiar` or `master`. It is a
  field on `action`, not a kind of its own (spike #2043). Foundry files both lists under one category and has no master
  flag, so the importer sets `type` from a curated slug list (`familiarAbilityOf`, `libs/rules/sdk`): the master
  abilities of Player Core and Player Core 2 (Cantrip Connection, Extra Alchemy, Extra Reagents, Extra Vial,
  Familiar Focus, Focused Rejuvenation, Innate Surge, Item Delivery, Lifelink, Recall Familiar, Restorative
  Familiar, Share Senses, Spell Battery, Spell Delivery). Every other familiar-category action is a familiar ability.
  A catalog test checks every committed ability against the list. `familiarAbility.prerequisites` lists what the
  builder checks before offering it, all of which must hold: `level`, `class` (an entry slug), `tradition`,
  `feature` (`hex-cantrips`, `focus-pool`, `cantrips`, `infused-reagents`, `quick-alchemy`, `advanced-alchemy`,
  `versatile-vials`), `spell-slot-rank`, `skill-rank`, `familiar-kind` (`animal`, `object`, `construct`, `plant`,
  `homunculus`) and `ability`, another action slug the familiar must carry. They come from the same curated mapping
  as the type, because the wording varies too much to parse.
- **Trigger events.** An action or effect that fires on an event has a `triggerEvent`: an `event` (`initiative`,
  `turn-start`, `turn-end`, `cast-spell`, `strike`, `damage-taken`), each from the point of view of the character it
  belongs to, and an optional `predicate` over the event's roll options. The spell cast or the weapon used is the
  event's `item`, as in Foundry, so "you cast a focus spell" is `cast-spell` with `item:trait:focus`. The rich text
  `trigger` stays the wording shown. `autoApply: false` makes a free, beneficial ability prompt rather than apply at
  once, and needs a `triggerEvent` (play-and-campaigns.md, "Triggered abilities"). A feat or class feature that is an
  action carries both on its `action`.
- `environment`: a situation a character is in, which is not a condition. Its adjustments are its `rules`,
  applied while it is active. `restrictions` lists what it forbids: each has an `id` (`speech`, `fire-effects`),
  unique in the environment, that abilities name to lift it, and a `reason` the sheet shows. `consequences` lists what
  staying costs: after `after` (a count of rounds, minutes, hours or days), `applies` (a condition or effect, by
  `ContentId`) is put on the character, again each time that long passes with `repeats`. A `LiftRestriction` rule
  element (`restriction`, optionally one `environment`) on anything in play lifts a restriction while its predicate
  holds; the sheet names the entries that lift it.

Two checks span fields: a reaction needs a `trigger`, and every condition in `implies` needs a `GrantItem` of it in
`rules` with no predicate. Foundry applies implied conditions (Grabbed's Off-Guard and Immobilized) with
`GrantItem`, and so does the engine; `implies` is the list the sheet shows. The check runs one way: a condition may
grant more than it lists.

#### Build data

The same rule holds for build kinds: `data` is what Foundry pf2e stores, less what rule elements already express.
Lists of attributes, slugs and ids name each item once.

| Kind               | `data`                                                                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ancestry`         | `hitPoints`, `size`, `speed`, `reach`; `boosts`; `flaws`; `languages`; `additionalLanguages`; `vision?`                                                     |
| `ancestry-feature` | `action?`; granted by its ancestry or heritage, never picked                                                                                                |
| `heritage`         | `ancestry?`, absent for a versatile heritage                                                                                                                |
| `background`       | `boosts`; trained skills and lore are `Proficiency` elements, its skill feat a `GrantItem`                                                                  |
| `class`            | `keyAttribute`, the attributes it may be; `hitPoints` per level; `additionalSkills`; `skillIncreaseLevels?`; `roles?`; progression in `rules`               |
| `class-feature`    | `action?`; `tags?`; `keyAttributeOptions?`; always has a `level`                                                                                            |
| `feat`             | `category`; `prerequisites?` as rich text; `prerequisitePredicate?`; `onlyLevel1?`; `maxTakable?`; `action?`; `skills?`; `archetype?`; always has a `level` |
| `archetype`        | `dedication`; `multiclass?`, the class it is the multiclass archetype of                                                                                    |
| `deity`            | `category`; `sanctification?`; `domains`; `font`; `attributes`; `skills`; `weapons`; `spells`                                                               |

- **Boosts.** A boost is the attributes it may go to: one for a fixed boost, all six for a free one. An ancestry
  lists up to four, a background two (Farmhand: Constitution or Wisdom, then free). `flaws` are fixed attributes.
- **Languages.** `languages` and `additionalLanguages.options` are `language` entries by `ContentId`;
  `additionalLanguages.count` is the number picked beyond those granted, before the Intelligence modifier.
  A feat, heritage or class feature teaches languages with `Language` elements, which the character model reads
  (character-model.md, "Languages").
  `vision` is the `sense` entry an ancestry sees with (darkvision, low-light vision), absent for ordinary vision.
- **Ancestry features.** Keen Eyes, Plant Nourishment and the like are their own kind, `ancestry-feature`, as class
  features are, rather than a feat category: an ancestry feat slot queries feats by the ancestry's trait, which its
  features carry too, so as feats they would be offered there. An ancestry or heritage grants each by `GrantItem` in
  its `rules`, and its roll option is `feature:<slug>`, as in Foundry.
- **Key attribute options.** A class feature's `keyAttributeOptions` widen its class's `keyAttribute` while the
  character has it at 1st level: a rogue keys off Dexterity, or Strength once Ruffian is its racket (Mastermind
  Intelligence, Scoundrel Charisma). A key attribute picked that the class no longer offers is kept, invalid.
- **Class progression.** Perception, save, attack, defence, skill and class DC ranks are `Proficiency` elements,
  later ranks behind a level predicate (`{ "gte": ["self:level", 7] }`). Each class feature is a `GrantItem`, and
  each feat slot a `ChoiceSet` querying feats (`["item:trait:fighter", { "lte": ["item:level", "self:level"] }]`)
  behind the level it opens at. Foundry's `classFeatLevels` and the other feat level lists have no field here; its
  `skillIncreaseLevels` is the one kept (Player Core's 3rd and every second level when absent; a rogue's every level
  from 2nd), as the builder opens skill increase slots itself (character-model.md, "Skills"). The
  subclass (a doctrine, muse, order or school) is a class feature's `ChoiceSet` querying class features by tag
  (`["item:tag:cleric-doctrine"]`), with the `GrantItem` of its pick; a class feature's `tags` are its roll options
  `tag:<tag>`, and the class's `subclass` names the tag its subclass options carry, since a class may have more than
  one such query (a wizard's arcane school and thesis) ([ADR-0036](../adr/0036-class-names-its-subclass-by-tag.md)).
  A class's `roles` (`spellcaster`, `melee`, `ranged`, `tank`, `healer`) say what it does at the table, for the generator
  and for pickers that filter classes by play style. A class may have several; every official class has at least one,
  and every role has a class (a catalog test). The field is `roles`, not `archetypes`, to keep that word for the
  Pathfinder kind. A homebrew class that sets none is not offered by a role filter.
- **Feats.** `category` is Foundry's: `ancestry`, `class`, `general`, `skill` or `bonus`; an archetype feat is a
  class feat with the `archetype` trait. `maxTakable` is a count or `unlimited` (Foundry's `null`), once when
  absent. A feat with `onlyLevel1` must be level 1. `action` is an `action` kind's `data`, for a feat or class
  feature used as an action. `skills` are the skills a feat is about (Assurance); `archetype` is the `archetype`
  entry an archetype feat belongs to, by `ContentId`. The sheet placement override is the envelope's `display`.
  Foundry's feature categories on the same item type go elsewhere:
  `classfeature` is the `class-feature` kind, `ancestryfeature` the `ancestry-feature` kind, and `calling`, `curse`,
  `deityboon` and `pfsboon` have no kind yet, so the importer reports them.
- **Prerequisites.** `prerequisites` keeps Foundry's text and gains `prerequisitePredicate?`, which the prerequisite
  pass derives where it can parse the text ("trained in Medicine", "Champion Dedication", "Strength +2"; Foundry
  import, Prerequisite enrichment). A feat with no predicate is offered as unknown under three-valued predicates
  (ADR-0002): shown with its text, never hidden, never treated as met. The coverage report lists the unparsed
  prerequisites. A feat whose text has several `;`-separated clauses also gets `prerequisiteClauses?`: each
  clause as printed with its own `predicate?`, absent where that clause doesn't parse. A picker shows a line for each
  clause in its own state (met, unmet or unknown), and a feat with no predicate of its own is unmet when any clause
  is, else unknown when any is, else met. A lone clause is the feat's own state, so it has none.
- **Archetypes.** Foundry keeps them as journal pages; the importer builds the entry from the page and its
  dedication feat (Foundry import, Archetypes).
  `dedicationLock?` is how many other archetype feats a character needs before another dedication (2 when
  absent; character-model.md, Archetype dedications). `additionalFeats?` is the feats of other sources it lists
  under "Additional Feats", each with the level the archetype gives it: a character holding the dedication can take
  one as an archetype feat of that level, and it counts toward the dedication lock. The schema has no field for what an
  archetype's list qualifies, so the three special cases are data without notes in the entry:
  - A printed name that matches several feats (Mature Animal Companion as a druid and a ranger feat, Improved Twin
    Riposte as a fighter and a ranger feat) lists each of them at the archetype's level; the prerequisites decide which
    one a character can take. A name a legacy and a remaster entry share lists the remaster one. A remaster rename lists
    the renamed feat (Point-Blank Shot is Point Blank Stance).
  - Beastmaster's partial feats ("Initiate Warden (Heal Companion and Magic Hide only)", "Advanced Warden (Enlarge
    Companion only)") list the whole feat: the restriction to some of the spells it grants is not modelled, and the
    entry's text states it.
  - Chelaxian Scion's eight per-heir lists are one list, each feat at each level any heir gives it (Knowledge is Power
    at 4 and 8). The choice of heir is not modelled, so the picker offers every heir's feats.
  - Living Vessel's additional feats are "your GM might determine" ones: pactbinder pact feats at the pactbinder's
    levels, decided at the table. It has no `additionalFeats`.
- **Deities.** `category` is `deity`, `pantheon`, `covenant` or `philosophy`. `sanctification` is `can` or `must`
  with `holy` and/or `unholy`. `domains` has `primary` and `alternate` domains, each one of Foundry's config keys
  (`DeityDomain`, apocryphal variants included; the import files Disorientation under `delirium`, Nothingness under
  `void` and Dragon under `wyrmkin`, as Foundry keys them). `font` is `harm` and/or `heal`, `skills` are statistic
  selectors, `weapons` base weapon slugs (a weapon's `baseItem`), and `spells` one spell per rank from 1 to 10. A
  philosophy has no font, domains or spells, and divine skills must be `skill:` selectors. A deity on a character
  sets `deity:primary:<slug>`, and under `deity:primary` its sanctification, favoured weapons and fonts, as Foundry
  does (ADR-0046), and its divine skills (`deity:primary:skill:medicine`, ADR-0048).

#### Magic and play data

Foundry pf2e stores a spell's range, targets, casting time and duration as free text; Pioneer stores them as
structures, and the importer reports a spell whose text doesn't map
([ADR-0021](../adr/0021-structured-spell-casting-fields.md)). Rule elements on a spell are rare: what it does beyond
its damage is its description, and the effects it applies are `effect` entries.

| Kind                     | `data`                                                                                                                                                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `spell`                  | casting fields; `traditions`; `damage`; `heightening?`; `counteraction?`; `dismiss?` (ending it takes the Dismiss action); `dismissNote?` (rich text on how it ends early otherwise, a free action or reaction; not with `dismiss`) |
| `ritual`                 | casting fields; `primary` check; `secondary` checks and `casters`                                                                                                                                                                   |
| `spellcasting-tradition` | `skill`, the skill that recalls and identifies its magic (`skill:arcana`)                                                                                                                                                           |
| `effect`                 | `category`, `spell`, `feat`, `equipment` or `other` (a GM's); `duration`; `badge?`; `triggerEvent?` and `autoApply?`, as on an action; level is the envelope's                                                                      |

- **Casting fields.** `rank` 1 to 10. `time` is `actions` with a glyph `cost`, and `upTo` for a range ("one to
  three actions", Heal), or `time` with a `count` of rounds to years ("3 days"). `range?` is feet, `miles` (whole
  or half, "half a mile"), `touch`, `planetary`, `interplanar` or `unlimited`, or `either` of two or three of
  those the caster picks from ("touch or 30 feet"). `area?` is a `shape` (`burst`, `cone`, `cube`, `cylinder`,
  `emanation`, `line`, `square`) and `size`, with a `width` on a line and `details` as rich text when the book
  narrows the area ("all squares in a 20-foot-radius burst that contain plants"). `targets?` lists the
  alternatives in `any` ("1 willing living creature or 1 undead"), and in `plus` targets taken as well ("1 ally and
  1 enemy"). Each has a `count`: a number (`upTo` for "up to"), `any` ("any number of creatures") or `all` with
  where they are, `within` the `area` or `range` ("enemies in the area"); `triggering` for "the triggering
  creature"; what it is (`creature`, `object`, `ally`, `enemy`, `corpse`, `weapon`, `item`, `spell-effect`, or the
  caster's `companion`, `animal-companion`, `familiar`, `eidolon`); `qualifiers` (`willing`, `living`, `dead`,
  `dying`, `sleeping`, `falling`, `flying`, `corporeal`, `unattended`, `magical`) and `traits` ("1 extraplanar
  creature", "1 animal"). `you` is `and` for "you and up to 4 allies", `or` for "you or 1 ally". `duration?` is a
  `time` (with `sustained` for "sustained up to 1 minute", or `upTo` for "up to 10 minutes", never both),
  `rolled` dice of a unit ("4d12 hours"), `sustained`, `until` the end of this turn, the start or end of the next
  (the caster's, or the target's `of: target`) or the next daily preparations, `unlimited`, `varies` when the
  text says how long ([ADR-0049](../adr/0049-spell-durations-the-text-gives-vary.md)), or `either` of two or three
  of those ("10 minutes or 8 hours", "1 round or sustained up to 1 minute"); an instant spell has none.
  `defense?` is a `save` (a `save:` selector and `basic`), the passive defence it is `against` (`ac` or a `save:`
  selector for that save's DC, Foundry's `passive`), or both; a spell attack is marked by the `attack` trait, as in
  Foundry. `cost?` and `requirements?` are rich text.
- **Spells.** Cantrips and focus spells are spells with the `cantrip` or `focus` trait, as in Foundry. `traditions`
  are `arcane`, `divine`, `occult`, `primal`. `damage` parts each have a `key` (Foundry's record key), a damage
  formula that may read the casting entry (`@spellcasting.attr`), a `damageType` (none when untyped: Disintegrate,
  Breath of Life), an optional `category`, `kinds` (`damage`, `healing` or both) and the `materials` it counts as
  (Moonbeam's `silver`). `heightening` is an
  `interval` (every so many ranks, add a formula to named damage parts and feet to the area) or `fixed` (at each
  listed rank above the spell's, replace at least one of damage, range, area, targets, duration, casting time or
  traits; `traits` is the spell's whole list then). `variants` are the ways to cast it (Heal's one-, two- and
  three-action versions, Gouging Claw's slashing or piercing), Foundry's `override` overlays: each has an optional
  `name` and at least one of `time`, `range`, `area`, `targets`, `duration`, `defense`, `damage` and
  `heightening` that it has instead of the spell's, the rest as the spell has it. A variant's `damage` is its whole
  list of parts and its `heightening` its whole heightening, so a reader never lays a variant over the spell (Foundry
  does, by part key). Spellcasting-entry `location` has no field yet.
- **Rituals.** Foundry stores a ritual as a spell with ritual data. A check is one of its `skills` (`skill:`
  selectors; `skill:lore` is any Lore, narrowed by `loreRelatedTo`), at a `proficiency` when it names one, or a
  `ranked` rank for each skill when they differ. It may have a `dc` of its own and a `pick` that says how its skill is
  chosen: by the `tradition` of the spell cast, or, for a secondary check, the skill the primary check `primary-used`
  or `primary-unused`. A check every skill of which needs mythic proficiency is `mythic` (no rank of the table), and a
  `note` holds what else it asks ("you must be a demon"). A check Foundry words in a way these cannot state is kept as
  its `text`, so the ritual still imports. Each secondary check is its own, and `casters` is absent where Foundry gives
  none.
- **Effects.** `duration` is a `time` of rounds to days with an `expiry` (`turn-start`, `turn-end`,
  `round-end`) and `sustained`, a `turn` (until the `turn-start` or `turn-end` of the turn it is applied in),
  `encounter` or `unlimited`. `badge` is a `counter` starting at `value` between
  `min` and `max`, with `labels` and `loop`, or a rolled `formula` that may `reevaluate` at initiative or a turn's
  start or end. Foundry's `tokenIcon`, `unidentified` and the context of the action that applied it are play
  state, not content.
- **Polymorph effects that are no battle form.** An effect needs the `polymorph` trait to be exclusive with other
  forms (`play-and-campaigns.md`, "Conditions and effects"). Foundry's effects carry no traits, so the importer gives a
  `Spell Effect: X` (or `Spell Effect: X (variant)`) the trait of a `polymorph` spell `X`, and an `Effect: X` that of a
  `polymorph` feat or action `X`, among the import's own entries. A catalog test fails when a committed effect lacks
  it. A pack is never re-imported (ADR-0031), so the committed packs got the trait in a one-off content pass; the
  werecreature's `Effect: Change Shape (Werecreature)` got it by hand, as its action is not in the packs. The
  legacy import does not give the trait yet: the catalog test lists the 12 Secrets of Magic effects that lack it.
  Humanoid Form shows the shape such a form takes: a `ChoiceSet` for the form
  (`humanoid-form:small|medium|large`), a `CreatureSize` for each, `ActorTraits`, and `RollOption` toggles for what
  the player turns on while it lasts (`option:pass-as-humanoid`, and `option:humanoid-form-sense` with a suboption per
  sense). An active form keeps one chosen roll option, so a further choice is a toggle with suboptions, not a second
  `ChoiceSet`. Foundry's rank gates (`parent:origin:item:level`) are not facts here and are dropped, and
  `proficiency:untrained` is not a roll option, so the untrained bonus is `ternary(@rank.skill.deception, 0, @level)`
  in the value.

#### Equipment data

Every item kind but `kit` always has a `level`, 0 to 30, and has the physical fields beside those listed. Foundry
pf2e's `ammo` items are consumables with the `ammunition` category, and its `backpack` items are equipment with a
`container` ([ADR-0023](../adr/0023-equipment-kinds-diverge-from-foundry-items.md)). Whether an item is equipped,
invested or identified is play state, not content.

| Kind         | `data`                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------ |
| `weapon`     | `category`; `damage`; `usage`; `group?`; `baseItem?`; bomb and ranged fields; `runes?`; `staff?` |
| `armor`      | `category`; `acBonus`; `group?`; `baseItem?`; `dexCap?`; penalties; `strength?`; `runes?`        |
| `shield`     | `acBonus`; `hardness` and `hitPoints`, required; `baseItem?`; `speedPenalty?`; `runes?`          |
| `equipment`  | `usage?`; `container?`; `apex?`; `staff?`                                                        |
| `consumable` | `category`; `uses?`; `damage?`; `spell?`; `ammunition?`; `usage?`                                |
| `rune`       | `type`, `fundamental` (with `rune` and `grade`) or `property`; `etchedOnto`                      |
| `treasure`   | `category?`: `art-object`, `coin`, `gem` or `material`                                           |
| `kit`        | `price?`; `items`; no physical fields                                                            |

- **Physical fields.** `price?` is `coins` (`pp`, `gp`, `sp`, `cp`, at least one) for `per` items when sold in a
  batch; an item with no price has none. `bulk` is `negligible`, `light` or a whole number, for `bulkPer` items
  when not one (10 arrows are light, 1,000 coins are 1 Bulk). `size?` is medium when absent; `hardness?`,
  `hitPoints?` and `material?` (a precious material slug and its `grade`) complete them.
  `activations?` are the ways to activate it that have a frequency, each a `slug` (its name within the item), a `name`
  and a `frequency` as an action has. Foundry pf2e keeps no frequency on an item, so the importer reads it from the
  description's "Activate" and "Frequency" lines; one it cannot read is reported and left out.
- **Usage.** Foundry's `usage` string split into parts: `held` in `one`, `one-plus` or `two` hands; `worn`, with a
  `slot` slug (`cloak`, `backpack`) or none; `affixed`, `attached`, `applied` or `installed` `to` a slug
  (`armor-or-a-weapon`); or `tattooed`, `implanted`, `carried` or `other`. Armour and shields have none.
- **Weapons.** `category` is `unarmed`, `simple`, `martial` or `advanced`; `group` one of the remaster groups;
  `baseItem` the base weapon slug, which a deity's favoured `weapons` also name. `damage` is `dice`, a `die` (`d4`
  to `d12`) and a `damageType`, with `persistent` damage as a formula and type (bombs); with no `die`, `dice` is flat
  damage (a blowgun's 1), and 0 is none (a glue bomb). `range` is the range increment, `reload` the actions to
  reload, and `ammunition` the `type` it fires, or `builtIn`, with its `capacity`: the ranged fields. With no `type`
  and not built in, it fires any ammunition that isn't a magazine. Traits carry the rest (`versatile-p`,
  `thrown-20`). Alchemical bombs are weapons, as in Foundry; `splash` and `itemBonus` are their splash damage and
  attack bonus.
- **Armour and shields.** Armour `category` adds `light-barding` and `heavy-barding` to the proficiency categories.
  Penalties are their size: `checkPenalty` 1 is -1, `speedPenalty` 5 is -5 feet, where Foundry stores them
  negated. `strength` is the Strength modifier at which the penalties go away. A shield that is also a weapon says
  so with its `integrated-…` trait, and a specific one lists that weapon's `integratedRunes`.
- **Runes on specific items.** A specific magic weapon or armour has the `runes` it comes with: `potency` and
  `striking` or `resilient` grades 1 to 4, and `property` runes as `rune` entries, up to five. A potency
  rune's grade limits the runes etched later, not a specific item's, which may come with a property rune and no
  potency rune (a returning starknife).
  A specific shield has a `reinforcing` grade 1 to 6.
- **Runes.** Foundry stores a rune as equipment with an `etched-onto-…` usage and keeps what property runes do in
  code; here a rune is its own kind, and what a property rune does is its `rules`. A `fundamental` rune is
  `potency` (weapon or armour, separate entries), `striking` (weapon), `resilient` (armour) or `reinforcing`
  (shield), at a `grade` up to 4, or 6 for reinforcing. `etchedOnto` is the `item` (`weapon`, `armor`, `shield`)
  and a `restriction` slug from Foundry's usage (`melee`, `metal`).
  A `property` rune with no `rules` and no `activations`, or with `unapplied: true` (the engine applies only part of it),
  shows as "not applied" on the sheet, so the player applies it by hand; the mark goes as the rune's content lands.
  A weapon property rune's damage rules select
  `etched-damage`, which reaches only the Strike of the weapon the rune is etched on, not every Strike the character
  has (`strike-rules.ts`). The energy runes (corrosive, flaming, frost, shock, thundering, and their greater grades)
  carry their extra damage that way. The greater grades ignore resistance (`ignoreResistance`), and Wounding's
  bleed is the same element. Their critical-hit effects (a condition, a save, damage to other creatures) are
  `CriticalEffect` elements: shown on the Strike, not applied. A `trigger` of `hit` (pacifying's Will save when you damage
  a creature) or `natural-twenty` (vorpal's decapitation) and `reaction` say when one happens. Grievous is a
  `CriticalSpecialization` that is `grievous` and `etched`: the further benefit of the weapon group, on the critical
  hit note. A mythic potency rune is an `etched` `ItemAlteration` of `potency` that upgrades it to 4; such a rune takes
  no property slot of its own (ADR-0078). The rest are recorded gaps in
  `property-rune-rules.test.ts` until the engine can express them, and the runes with an activation belong to the
  weapon activations story. An armour property
  rune that gives an item bonus (shadow's Stealth, slick's Acrobatics to Escape and Squeeze) is a `FlatModifier`; the
  rest, among them the resistances that need the crafter's damage type, are recorded gaps in the same test.
- **Consumables.** `category` is Foundry's (`potion`, `scroll`, `wand`, `talisman`…) plus `ammunition`. `uses` is
  how many times it is used before it is spent, once when absent; a `kept` one stays when spent (a wand, cast once a
  day). `damage` is a formula, type and `kind`
  (`damage` or `healing`). `spell` is the spell a scroll or wand holds, by `ContentId`, and the `rank` it casts it
  at. Only ammunition has `ammunition`, the kinds it can be fired as (`arrows`, `bolts`), or a magazine's one
  kind; ammunition that names none fits any weapon that doesn't take a magazine.
- **Equipment.** `container` is its `capacity` in Bulk (no limit when absent), how much of what it holds is `ignored`
  however it is carried (a backpack's first 2), and its `heldBulk` when held or stowed differs from its `bulk` worn
  (a backpack is negligible worn, light carried).
  `apex` is the attribute an apex item raises.
- **Staves.** A staff is a weapon or an item with the `staff` trait and typed `staff` spells: a list of ranks, each
  `cantrip` or a spell rank 1 to 10, with the spells (`ContentId`s) the staff lists under it, each rank once. The
  charge cost of a spell is its rank, and a cantrip costs none; it is read from the rank, not stored
  (`staffCharges`). Magic staves are weapons in Foundry; a coda instrument is equipment. A staff with no `staff` is
  a staff whose list is not typed yet, listed by the coverage report.
- **Kits.** `items` are `ContentId`s with a `quantity`, and a container in a kit lists its `contents` the same
  way. A kit has no level or Bulk; a class kit carries its class's trait.

### Creatures

A `creature` entry holds a full stat block in `data` (`CreatureData`, `libs/rules/rule-elements/src/typed-content.ts`;
`creature.ts` holds the same schema with `rules` as references); its level, rarity and traits are the envelope's.
The core numbers are required: `role`, `size`, `perception`, `attributes`,
`armorClass`, `saves`, `hitPoints`, the three IWR lists and the land `speed`. The rest is optional, so an entry
written with only the core numbers still validates (`creature-stat-block.ts`):

- **`role`**: `monster` or `npc`, a field of the one `creature` kind rather than a separate `npc` kind, so there is one
  browser and one stat block (`hazard` joins as a third value). A monster's creature type is one of its traits. An
  NPC may also carry `npc` details, optional and refused on a monster: `ancestry` (a slug), `occupation`,
  `levelRange` (`min` to `max`, the levels the archetype is written for) and `classHints` (class slugs, "fights like a
  fighter"). The browser lists creatures as the `creature` kind, public like every other, and filters them by the
  common level, rarity and traits facets and by `role` and `size` (`CREATURE_FACETS`). A list with creatures adds the
  role, size, HP and AC columns, and its level column sorts by number (a creature runs from -1). Search and the global
  search find them like any entry.
- **`skills`**: a `skill` slug (`stealth`, `warfare-lore`), its printed `modifier` and an optional `note`.
- **`senses`**: a `sense` slug, its `acuity` (precise, imprecise, vague) and `range` in feet.
- **`languages`** and **`conditions`**: slugs, unique. `conditions` are those the creature starts a fight with.
- **`speeds`**: the other kinds of movement (`burrow`, `climb`, `fly`, `swim`), each with its `speed`.
- **`strikes`**: a `name`, melee or ranged, the printed attack `bonus`, a list of `damage` parts (dice, die, flat
  `bonus`, type, persistent), `traits`, a melee `reach` or ranged `increment`, and `effects` prose ("plus Grab").
  The bonus is printed because a creature has no proficiencies to derive it from.
- **`abilities`**: passive traits, actions, reactions and free actions. An ability is an inline structure, not an
  `action` entry: it belongs to one stat block, and has no entry of its own to link to or search. It has a
  `name`, `traits`, a `description`, `rules`, and optionally a `cost`, `trigger`, `requirements` and `frequency`
  (those of `action`, whose glyphs and frequencies it reuses). A reaction needs a trigger. The same structure
  serves hazards when they arrive.
- **`spellcasting`**: a named entry with a `tradition`, a `preparation` (prepared, spontaneous, innate, focus: the
  vocabulary of ADR-0040, ADR-0041 and ADR-0050), the printed `dc` and `attack`, and its `spells`: each a spell
  `ContentId` at a `rank` (a cantrip is rank 1, as in the spell kind), with `uses` per day when innate, or
  `constant`.
- **`items`**: carried equipment, by `ContentId` and `quantity`.
- **`recallKnowledge`**: the line that says what a check reveals, as rich text.

The content browser shows a creature as a stat block (`pio-creature-stat-block` in `libs/rules/ui`), laid out like
the printed one, in each tier: the preview keeps to the name, perception, defences, speeds and Strikes; the panel and
the page show every part, and the parts a creature lacks are left out. A pack files creatures as flat stat blocks, so
the browser rebuilds the entry from the pack's `creatures`; its description comes from the kind's description shard.
Spells and items link through the page's rich text links. Printed numbers have no breakdown to open, since a creature
has no modifiers to derive them from.

### Rich text

Descriptions are stored as a small, safe document AST, not HTML: `RichText` in `libs/rules/sdk` (`rich-text.ts`),
see [ADR-0019](../adr/0019-rich-text-ast-rendered-in-rules-ui.md). A document is an array of blocks:

| Block       | Fields                                                                       |
| ----------- | ---------------------------------------------------------------------------- |
| `paragraph` | `content`: inline nodes                                                      |
| `heading`   | `level` 1 to 3, below the heading the text sits under; `content`             |
| `list`      | `ordered`; `items`, each a run of blocks, so items hold paragraphs and lists |
| `table`     | `caption?`, `header?` (one row of cells), `rows`; a cell is inline nodes     |
| `rule`      | a thematic break, as before a spell's heightened entries                     |

Inline nodes carry semantics so text stays live:

- `text`: a run of text, with `marks` `emphasis` and `strong`. Always text, never markup.
- `line-break`: a break inside a run, where the division is content (a stat line, a table cell).
- `ref`: a link to another content entry by `ContentId` ("[Off-Guard]", "[Seek]"), with an optional `label`; the
  name comes from the entry otherwise.
- `check`: a `statistic` selector, an optional `dc` (a number, or `{ against: <selector> }` for another
  statistic's DC such as a class DC), `basic` (saves only) and roll `options` ("DC 20 Athletics", "basic Reflex
  save").
- `damage`: `instances`, each a `formula` of dice and a formula (`2d6`, `1d8 + @attr.str`, `(@item.level)d6`) with an
  optional `damageType` and `persistent` or `splash` `category`; `healing` when it restores hit points ("2d6 fire
  and 1d6 persistent fire", "2d8 healing"). Everything but the dice is checked against the formula vocabulary.
- `template`: an area `shape` and `size` in feet, and a `width` for lines ("60-foot line, 10 feet wide").
- `duration`: a `count` of rounds, minutes, hours or days.
- `action-cost`: an action glyph (`one`, `two`, `three`, `free`, `reaction`), read out as its name.

Checks and damage become rollable with the dice work. A document may nest at most 24 levels of JSON and hold at most
5000 arrays and objects; anything bigger is rejected before the schema walks it.

`libs/rules/ui` renders it: `pio-rich-text` builds every node from frontier components and never sets HTML. Pages
give it names and links for references and statistics with `provideRichTextLinks`, and the outline level of its
headings with `headingLevel`. The rules playground's "Rich text" mode validates a document and previews it.

The importer converts Foundry's HTML and enrichers (`@UUID[...]`, `@Check[...]`, `@Damage[...]`, `@Template[...]`)
into this AST.

## Books and source references

Sources are first-class. `libs/rules/catalog/src/books.json` is the registry, validated on load by `BookRegistry`
(`Book` and `Books` schemas in `libs/rules/sdk`):

```ts
interface Book {
  id: BookId; // 'player-core', 'gm-core', 'monster-core'
  publisher: 'paizo';
  license: 'ORC' | 'Paizo-CUP' | 'homebrew'; // ContentLicense, shared with pack manifests
  remaster: boolean;
  released?: PlainDate;
  aonSourceUrl?: Url; // the book's AoN Sources page
}

// Titles are not stored: BOOK_TITLES maps each BookId to a message key, and the registry rejects a
// book without one (ADR-0024). Published books only: homebrew cites a `homebrew` source, and OGL
// joins ContentLicense when a legacy book is imported.

type SourceRef =
  | { kind: 'book'; book: BookId; page?: number; aon?: Url }
  | { kind: 'web'; url: Url; title?: string }
  | { kind: 'homebrew'; author: UserId; pack: PackId; url?: Url };
```

Validation: every entry needs at least one source. A `book` source may cite the book alone until its page and AoN
entry are known, as imported entries do before enrichment; the coverage report counts what is missing. AoN URLs must
be on `2e.aonprd.com` and point at an exact entry (`/Feats.aspx?ID=…`), not a search page.

Every view of content shows its sources with `pio-source-line` (`libs/rules/ui`), one line per entry, sources
joined in order:

- **Book**: the registry title, the page formatted for the locale, and an "AoN" link to the entry, named
  "AoN: Player Core page 123 on Archives of Nethys" for screen readers: "Player Core p. 123 · AoN". A book missing
  from the registry shows its id, flagged.
- **Web**: the title, or the URL's host without one, linked.
- **Homebrew**: the pack's name, linked when the source has a URL, and "by" its author.

It is presentational (ADR-0028): pack and author display names come in as inputs from the page that resolved them,
and a missing one falls back to the pack id or an unknown author. The rules playground shows it on a valid
"Content entry" and on each entry "Content filters" keeps; the content browser (#24) picks it up.

Checks that need the registry live in `libs/rules/catalog` (`sourceIssues`): a `book` source names a registered
book, and a `homebrew` source's `pack` is the entry's own pack. Each failure is a message descriptor naming the
entry, the source's index and the book or pack, at `sources[i].book` or `sources[i].pack`. The catalog runs them on
every pack it loads, so a wrongly sourced entry fails `bun run affected`; the rules playground's "Content entry" mode
runs them after the schema.

Enrichment data comes from two committed places (ADR-0070, ADR-0071). `content/enrichment/<pack>.json` maps an entry slug
to its book and, once known, its page and AoN URL; `EnrichmentMappingFile` validates it (a search page, another host or
a page below 1 is rejected) and `checkEnrichment` reports a mapping that names an unknown slug or book instead of
applying it. `content/aon/<book>.json` is a book's name-to-URL table from its AoN Sources page, fetched by
`just aon-sources`: a developer-run script that reads `robots.txt`, sends a descriptive User-Agent, keeps two seconds
between requests, uses `ETag`s and stops at the first refusal. It fetches only Sources pages and stores only names and
URLs. Nothing in CI, the importer or the app calls AoN. `bun run content:aon-propose` reads those tables and adds an
`{ book, aon }` mapping for each entry with exactly one URL for a same-named, same-kind listing (or its name without a
parenthetical or comma suffix: a variant maps to its family page, as on AoN), keeping every mapping already in
the file; entries with two candidates are reported, and a page number is never proposed. `just content-enrich --pack <pack>`
writes each mapping's page and AoN URL onto the entry's book source for that book in `content/packs/<pack>/*.json`: a value
already set is never replaced (there is no `--force`), a second run changes nothing, and only the source is edited.
It applies what `checkEnrichment` returns as applicable and exits 1 on its issues, or on a mapping whose book the entry
doesn't cite.

`bun run content:coverage` reports, per registered book, how many catalog entries cite it and which cite it by AoN
link alone, still waiting for a page, so pages can be filled in over time. It reports and never fails.

## Packs and storage

```text
content_packs        id, slug, title, publisher, owner_id (null = official), visibility, license, version,
                     content_hash, data jsonb, updated_at
content_entries      id, pack_id, kind, slug, name, level, rarity, traits text[], data jsonb, updated_at
content_pack_deps    id, pack_id, depends_on        -- a homebrew pack extending another pack (ADR-0057)
content_entry_texts  id, entry_id, locale, field, text jsonb, updated_at   -- translatable text per locale
content_entry_search id, entry_id, locale, vector tsvector, updated_at     -- full-text search, see "Search"
```

There is no `content_books` table: the book registry is code, and a book's title is a message key (ADR-0024).
A pack's `id` is UUIDv5 of its slug (`contentPackId`), as an entry's is of `<pack>/<slug>`. Each `data` column holds
the whole `pack.json` or `ContentEntry`, so a row reads back as the file it came from; the other columns copy the
fields the content browser filters on (GIN index on `traits`, btree on `level` and `(pack_id, kind)`). Search has its
own table, see "Search".

- **Official packs** are imported once into `content/packs/<pack>/<kind>.json`, then edited by hand as normal PRs
  (diffable), and upserted on deploy by id. Errata is a hand edit and a diff (ADR-0031). `pioneer-api migrate` seeds them
  after applying migrations; `pioneer-api content-seed` (`bun run content:seed`) seeds alone (ADR-0029). Each pack
  is one transaction: the pack row and its entries are upserted, entries no longer in the pack are deleted, and a
  failure leaves the pack as it was. `content_hash` is SHA-256 of the pack's canonical JSON and the seed format; a
  pack whose hash is already stored is skipped without writing. Content is seeded before a new image takes
  traffic, so a content shape the serving image cannot read ships in two deploys, reader first.
- **The API reads content from these tables**, never from the JSON bundled into its image. `StoredContentSource`
  (`libs/rules/infrastructure`) builds one `ContentRegistry` per process from the official packs' rows, checked
  again as the files they hold and registered in slug order. Each use of content first reads the stored
  `content_hash` values, so a re-seed rebuilds the registry on the next request without a restart.
  `registry(packs)` adds the homebrew packs in force for a character (its campaign's, else its own that its owner may
  still read; ADR-0060) and the packs they extend, after the official ones and each after what it extends. One registry
  is kept per set of packs, under the stored hashes of all of them, up to 64 sets.
- **Homebrew packs** are created in the app and owned by a user. Visibility is private, campaign or public.
  `libs/homebrew` creates them: a new pack is an empty `pack.json` under the license `homebrew`, private, with a slug
  unique across every pack (official ones included, so a homebrew pack never takes an official pack's key). The
  actor's own packs are listed at `GET /homebrew/packs`; another user's pack is a 404.
- **Homebrew entries** are written in the app by the pack's owner, and only the owner: anyone else gets a 404.
  `POST /homebrew/packs/:id/entries` starts an entry of a kind from that kind's starter data (`starterData`,
  `libs/homebrew/domain`); the author sets its name, level, rarity and traits, and the rest of `data` starts as
  placeholders. Archetype and kit are not offered, since their data refers to other entries. The slug is
  `<kind>:<name>` (ADR-0034), unique per kind in the pack, and the id is the UUIDv5 of `<pack>/<slug>`, so
  it never changes. Entries are archived, never deleted (ADR-0062): `content_entries.archived_at`, with
  `archive.protect` rejecting `DELETE`. An archived entry is in force nowhere, is left out of the pack's bundle, search
  and entry counts, and keeps its slug. The official seed archives entries a book no longer holds, and restores them
  when they return. Every entry write moves the pack's version and content hash.
- **Overriding official content** in homebrew is a new entry with `supersedes` pointing at the official one.
  The registry resolves supersession per character or campaign, so a GM can house-rule a feat without touching
  the official row.
- **Enabled packs** are chosen per campaign (and per character outside campaigns). The registry is built from
  exactly those packs. A GM enables a homebrew pack they may read, which enables the packs it extends too; official
  packs are always on (ADR-0058). A character outside campaigns enables its own in `character_packs`, the owner's
  private packs included; in a campaign it uses the campaign's and its own rows wait (ADR-0060).
- **Enabled variant rules** are chosen the same way: a GM per campaign in `campaign_variant_rules`, a character outside
  campaigns in `character_variant_rules`. A variant rule can be enabled only while a pack in force defines it, and is read
  against the packs in force, so one whose pack is off waits and comes back with it (ADR-0061).

Official content is JSON, not TypeScript: thousands of entries as TypeScript would slow typechecking for no benefit,
and homebrew cannot use that path. A pack directory holds:

- `pack.json`: the manifest (`id`, `title`, `publisher`, `license`) and pack-wide data no entry holds. The core
  rules pack keeps its proficiency bonus table (ADR-0026) and roll option namespace table here.
- `<kind>.json`: an array of `ContentEntry` envelopes of that kind, in a stable order.

The hand-authored pack (`core-rules`) lives
there too, beside the Foundry imports `player-core`, `player-core-2`, `gm-core`, `monster-core`, `monster-core-2`, `npc-core`,
`divine-mysteries`,
`treasure-vault`, `howl-of-the-wild`, `war-of-immortals`, `mwangi-expanse`, `secrets-of-magic`, `rage-of-elements`,
`tian-xia-character-guide`, `dark-archive-remastered`, `character-guide`, `impossible-lands`,
`core-rulebook`, `advanced-players-guide`, `book-of-the-dead`, `knights-of-lastwall`, `absalom-city-of-lost-omens`, `the-grand-bazaar`,
`gamemastery-guide`, `dark-archive`,
`bestiary-1`, `bestiary-2`, `bestiary-3`, `the-show-must-go-on`,
`impossible-magic`,
`guns-and-gears`, `battlecry`, `cheliax-infernal-inheritance`, `rival-academies`, `shining-kingdoms`, `draconic-codex`,
`hellfire-dispatches`, `high-seas`, `season-of-ghosts`, `hellbreakers`, `gatewalkers`, `myth-speakers`,
`revenge-of-the-runelords`, `secrets-of-the-unlit-star`, `troubles-in-grayce`, `hells-destiny`, `bastion-of-blasphemies`,
`the-dead-gods-hand`, `wardens-of-wildwood`, `curtain-call`, `triumph-of-the-tusk`, `spore-war`, `shades-of-blood`,
`prey-for-death`, `claws-of-the-tyrant`, `clockwork-mystery`, `tian-xia-world-guide` and `foolish-housekeeping`
(`mwangi-expanse`, `secrets-of-magic`, `rage-of-elements`, `character-guide`, `impossible-lands`, `book-of-the-dead`,
`knights-of-lastwall`, `absalom-city-of-lost-omens`, `the-grand-bazaar`, `gamemastery-guide`, `dark-archive`,
`bestiary-1`, `bestiary-2` and `bestiary-3` are
pre-remaster and OGL, for content the remaster books point at, such as the Goloma ancestry; the registry flags the
books the importer takes that way
(`Book.legacy` of `whole`, now also `core-rulebook` and `advanced-players-guide`, whose remaining legacy entries were
appended with `--replaced-legacy`, each remaster entry of the same name recording it in `supersedes`);
`the-show-must-go-on` holds the items `OGL_ENTRIES` lists and, since ADR-0077, every legacy entry a remaster entry
replaces: `--replaced-legacy` reads them from the pre-6.0 pf2e release in `legacyPin` of `content/import/<pack>.json`,
taking a legacy OGL document whose book and slug match a name behind `content/aon/supersedes/*.json`; the other legacy
packs get their replaced entries the same way. Every entry under the OGL, in an OGL pack or beside an ORC one, is
legacy).
`libs/rules/catalog` loads them lazily and checks every entry against its
schema and the book registry, so a malformed or wrongly sourced entry fails `bun run affected`. Ids are stored on
characters, so changing an entry's slug, its kind included, is a data
migration; a catalog test pins every id that exists. The slug names its kind (ADR-0034), so only two entries of one
kind and name in a pack collide.

**Legacy content is off by default.** The Legacy Content variant rule (`core-rules`, `LEGACY_CONTENT_VARIANT`) turns on
every legacy entry: those of an OGL pack and any OGL entry of another pack. A campaign enables it like any variant
rule (ADR-0061), as does a character outside campaigns; a new campaign enables none. While it is off, the content
browser, global search and the server search leave legacy entries out (`legacy=false` by default on
`/content/search`), and the sheet holds them back as unsupported: pickers offer none, and what a character already
holds stays, flagged.

### Delivery to the browser

The engine runs client-side, so the browser needs content. Packs are served as immutable, content-hashed bundles
split by kind and by purpose, cached in IndexedDB, and loaded lazily (spells only when a caster needs them):

| Bundle                                               | Contents                                 | Loaded                         |
| ---------------------------------------------------- | ---------------------------------------- | ------------------------------ |
| `player-core/feat.mech.<hash>.json`                  | ids, levels, traits, rule elements, data | when the engine needs the kind |
| `player-core/feat.names.<locale>.<hash>.json`        | names, short summaries                   | with the mechanics bundle      |
| `player-core/feat.desc.<locale>.<shard>.<hash>.json` | descriptions, sharded by id prefix       | when an entry is opened        |

Mechanics never depend on locale, so switching language downloads only text. Likely-next bundles are prefetched
when idle. Content browser search is server-side through per-locale `tsvector` (see "Search").

- **Descriptions, by shard.** A kind's descriptions are many and long, so `<kind>.desc.<locale>.<shard>.<hash>.json`
  holds those of the entries whose id starts with one hex digit (`descriptionShard`), as an object from id to
  `{ text: RichText, untranslated? }`. An entry with no description is in none, and a kind with none has no description
  bundles; the manifest lists each kind's shards (`KindBundles.descriptions`). The manifest is asked for in a locale
  (`GET /content/manifest?locale=de`, `locale` in the homebrew request body; default `en`), and its names and shards are
  that locale's. A name or description the locale has no translation of is the `en` one with `untranslated: true`, so
  nothing is blank; the entry page marks a fallback description. The manifest's `ETag` is taken over the pack hashes and
  the locale's texts, so an edited translation is served on the next ask.
- **Built from the seeded rows.** `contentBundles` (`libs/rules/rule-elements`) makes, per official pack, `pack.<hash>.json`
  (its `pack.json`), and per kind `<kind>.mech.<hash>.json` (entries sorted by id, without `name` or `description`)
  and `<kind>.names.en.<hash>.json` (id to name). The hash is the first 16 hex digits of SHA-256 of the bundle's
  canonical JSON, so equal content gives equal names, and a changed name changes only that kind's names bundle.
  `StoredContentBundles` (`libs/rules/infrastructure`) builds them once per set of stored `content_hash` values,
  as `StoredContentSource` does its registry.
- **Served publicly** (ADR-0007): `GET /api/content/manifest` (`public, max-age=10`) lists each pack's bundle files
  by kind, and `GET /api/content/bundles/<pack>/<file>` (`public, max-age=31536000, immutable`) serves one. A file
  no current manifest names is a 404, which the edge Worker does not cache. A pack in the manifest also carries `sizes`,
  the byte size of each file it names, which is optional so a manifest an older build kept in the browser still
  reads. The Legal page lists the caches from it, with each pack's Foundry release from `FOUNDRY_IMPORTS`.
- **Kept in the browser.** `ContentBundleCache` (`libs/rules/data-access`) reads the manifest once a session,
  keeps every bundle in IndexedDB by path, and evicts the paths a new manifest no longer names. Offline, the last
  manifest read stands in, so every kind kept still loads. `ContentLoader` builds a `ContentRegistry` of every
  pack with only the kinds a page asks for, then prefetches the likely next kinds (ancestry, then heritage and
  languages, and so on through building a character) when idle. A bundle that fails to load (a re-seed since the
  session read the manifest makes it a 404) sends the loader back for a new manifest, once. An entry read from
  the registry has no description: `ContentLoader.description(entry)` fetches the entry's shard of the kind's
  description bundles and keeps it in IndexedDB like any bundle.
- **Homebrew packs, for signed-in members.** `POST /api/content/homebrew/manifest` takes the pack ids a page uses
  and answers with the manifest of those packs and the packs they extend; `GET /api/content/homebrew/bundles/<pack>/<file>`
  serves one bundle (`HomebrewContentContract`, `libs/rules/rule-elements`). `HomebrewBundleService` (`libs/homebrew/application`)
  keeps to the packs the user may read: a pack they may not read is left out of the manifest and its bundle is a 404,
  the same as a missing one. `StoredPackBundles` and `PackSetCache` (`libs/rules/infrastructure`) build the bundles once
  per set of stored `content_hash` values. Responses are `private`, so the edge Worker, which keeps only `public`
  ones, never caches them. `ContentLoader.registry(kinds, homebrew)` adds those packs to the official ones. They are
  kept in memory for the session, never in IndexedDB, since they are the signed-in user's and change when they edit a
  pack. The sheet asks for the packs its character uses (the campaign's, else its own, ADR-0060), so it waits for that
  list before the registry builds.

### Registering a pack without touching the compiler's limit

The catalog's pack loaders (`libs/rules/catalog/src/*-packs.js`) are plain JavaScript, with their types in the
`.d.ts` beside each (`export function xPack(): Promise<PackContents>`). The compiler never reads a loader's
`import('….json')`, so a pack costs it nothing: the same project checked in 1s and 0.4 GB, not 60s and 4.4 GB, and no
number of packs reaches TS2859 ("Excessive complexity comparing types"). Bun and the Angular bundler read the `.js`
and resolve `@pioneer/content/packs/*` as before. To register a pack, add its `xPack()` loader to a `*-packs.js`
file, its declaration to the matching `.d.ts`, and its call in `index.ts`. Do not import pack JSON from a `.ts` file:
the compiler infers the type of every file it reaches.

## Search

Words typed into the content browser are matched on the server, since the bundles hold no descriptions. The filters
stay in the browser (see "Filters"): the server finds the entries, the browser narrows what it found.

- **Vectors.** `content_entry_search` holds one `tsvector` per entry and locale, with a GIN index. The name weighs more
  than the description (`setweight` A and B), so a name hit ranks above a description hit. A trigger on `content_entries`
  keeps the source-locale (`en`) vector current whenever an entry's `name` or `data` is written, by the seed or a
  homebrew import alike, so no writer has to remember. It reads the description from the entry's `data` and flattens the
  rich text to its words (`content_rich_text_plain`). The text search configuration comes from the locale
  (`content_search_config`: `english` for `en`, the language's own configuration for the ones Postgres stems, `simple`
  for any other). A trigger on `content_entry_texts` keeps a translated locale's vector current: the locale's name and
  description, each the entry's own where it has no translation, and it drops the vector with the last translated row.
  A search in a locale matches an entry through its vector in that locale, or through its `en` vector when it has none
  there, so an untranslated entry is still found. The trait and level indexes the filters use are on `content_entries`.
- **`GET /api/content/search`** (`ContentSearchContract`, `libs/rules/sdk`) takes `query` (the words), `locale`, `kinds`
  and `packs` (comma-separated), `limit` (at most 200, default 50) and `offset`, and answers `{ ids, total }`: the ids of
  one page of matches, best first, and how many entries matched in all. The words are read as a search box is used
  (`websearch_to_tsquery`: `"a phrase"`, `or`, `-not`), so no input is a syntax error. Ties fall to the name and then
  the id, so a page boundary never moves.
- **Who is searched.** Official packs are public (ADR-0007) and always searched. `packs` names homebrew packs to search
  too; those the signed-in caller may read (`PackAccessPolicy`, through `SearchableHomebrew`) are, and any other pack is
  ignored the way a missing one is. A search that names no pack is the same for everyone, so it is
  `public, max-age=60` and the edge Worker can share it; one that names packs is `private, max-age=10`, whether or not
  the caller may read them, since a shared copy would hand one user the answer worked out for another.
- **In the browser.** `ContentLoader.search` asks the server; it is not cached in IndexedDB, so it needs a connection.
  The content browser keeps the words in the URL as `q` and sends them as `query` to the list endpoint (see "Filters"),
  which matches, filters, orders and pages in one request.
- **Global search.** The app shell holds a public search box (`GlobalSearch`, `libs/content/feature`), opened with `/` or
  Ctrl/Cmd+K and loaded lazily with the content feature. Names match as you type among the official entries of the browse
  kinds loaded so far (`GlobalSearchIndex`): the kinds load one at a time when the browser is idle, starting when the box
  is first used, so typing never waits. Matches rank exact name, name prefix, word prefix, then substring. The server's
  results for the same words (once typing goes quiet) are added below; entries already listed never move. The browser
  sends no packs, so homebrew is only searched through the API.

## Filters

The content browser, the builder's slot pickers, spell preparation and the shop share one filter system. Each
kind declares its **facets** as data: a field path in the envelope or `data`, a type (`set`, `range` or `flag`)
and a message key, so adding a facet is a definition, not a UI change.

Facets beyond level, rarity, traits, book and pack:

- **`spell`**: rank; tradition; cast actions; range band; area shape; target count and kind (single target,
  allies, self); defence (attack, save and which); duration; sustained; damage type; heightens.
- **`feat`**: category; action cost; archetype; skill; prerequisites met (with the **Available to you** preset).
- **Equipment**: item kind; price; bulk; usage (held, worn, etched, affixed); consumable; magical; weapon group and
  damage type; armour category.
- **`action`**: cost; mode; skill; trait (the common traits facet).

Stored facets (ADR-0090): each entry keeps what it gives every facet of its kind in `content_entries.facets`, made by
`entryFacets` from the same `facetValues` the engine filters with, so the server can filter and count them.
`applyFacetFilters` and `facetValueCounts` (`shared/server`) are checked against the engine on the official content.

Behaviour:

- The content browser has no offline filtering: `GET /content/entries` lists a page of the entries the filters and
  words keep, and `GET /content/facets` counts one property's values (searchable, paged), both filtered by the
  database over the stored facets. The chip bar (`fr-filter-bar`) edits the filters, so a property can have several
  chips, including and excluding. The bar's fields carry the counted values; a value a chip names that the server did
  not count (an exclusion from a link, a value with no entries left) stays in the field without a count, so the chip
  can be opened and cleared. The table sorts by name, level or kind on the server; its other columns do not sort. The
  shop and slot pickers filter in the browser, through the same bar (`pio-facet-bar`, `libs/rules/ui`), which maps a
  filter state to chips and back.
- Within one facet values combine with OR, across facets with AND. Any value can be excluded ("not fire"). Every
  value shows how many entries it would leave.
- The filter state lives in the URL, so a filtered list can be linked and survives a reload. The whole bar is one
  param, a segment per chip: values joined by commas with `!` marking an exclusion, or a range as `min..max` with
  either end left out, after `<facet id>:`: `f=level:..5~traits:fire~traits:!evil` (`filterCodec`, `fr-filter-bar`;
  ADR-0068). The content browser, the shop (`f`) and each slot picker (`f.<slot>`, or `all` to show everything) write
  it. A range is written in the unit it is shown in (`bulk:..0.1`). Segments that don't read are dropped, never an
  error, so an old link still opens.
- An entry whose field is missing (no level) counts under **Unknown** rather than vanishing from every
  selection. A `set` or `flag` facet can pick or exclude Unknown like any value; a `range` drops unknown entries
  once a bound is set. A value's count is how many entries picking only that value would leave.
- The content browser (`/content`, `libs/content/feature`) keeps the kinds it lists in the URL too, `kind=feat,spell`,
  and its search words as `q`. It shows each kind's facets: a facet that reads only some of the kinds listed (weapon
  group) is left out unless the list holds one of them. Its table and chip bar are built from
  the facet definitions, so a new definition shows up without a template change.
- The browser is one embeddable component, `pio-content-browser` (`libs/content/feature`), at three tiers: `page` (the
  search, kinds, filter bar and the table with its view options in the toolbar), `panel` (the search,
  kinds, filter bar and a compact list whose names open the entry in place) and `preview` (the picked entry alone). What
  it shows is one plain value, `ContentBrowserState` (`libs/content/ui`: the kinds, the words, the filters and the
  picked entry), which every tier reads and writes and which survives `JSON.stringify`. The page tier's host keeps it in
  the URL as above. Every tier loads the same cached names, mechanics and description bundles through the content
  loader, and the tier only changes which regions `pio-content-browser-view` draws.
- The character sheet docks the content search in its drawer (`fr-drawer`, ADR-0065). `pio-content-side-panel` is the
  shell's global search (same name matches, merged server results and combobox) with the picked entry read under it
  (the `preview` tier) and a link back to the results. The drawer being open, the words and the entry are in the
  address (`drawer`, `sq`, `se` as `kind:name`), so a reload restores them. The character context may not import the
  content one, so the app provides the panel through `SHEET_SIDE_PANEL` and the panel loads its own message scopes
  (ADR-0069); while it is mounted the shell search is hidden (`ShellSearch`) and the panel takes the shortcut.
- Statistics are a browsable kind. A pack files them as definitions (`pack.statistics`), so the browser's entry lookup
  rebuilds the entry from the definition and takes the description from its shard, as it does for creatures. A skill's
  description is one paragraph (the preview tier shows a single block): what it covers, its key attribute and the
  actions it enables. The sheet's skill names open `statistic:<skill>` in the panel, and every Lore opens
  `statistic:lore`, the generic Lore entry. The committed JSON is the source of truth (ADR-0031), so a re-import never
  touches these descriptions.
- An entry opens at `/content/:kind/:slug`, the kind and the name part of its slug (`/content/feat/power-attack`), public
  like the list. The page shows the entry with `pio-entry-preview` in full: the summary until its description shard
  loads, then the description. It loads the kinds the browser lists and conditions beside the entry's own, so a
  reference in the text is named and linked; one to an entry not loaded shows its label without a link. Engine-derived
  lines (`effects`) need a character, so the page shows none.
- The engine (`libs/rules/sdk`: `facet.ts`, `facet-filter.ts`) is pure and runs on parsed
  entries; the rules playground's "Content filters" tool exercises it.
- A facet reads a field path or derives its values from the entry. Spell facets derive (`spell-facet-values.ts`):
  range falls into bands (touch, up to 30, 60 and 120 feet, longer, miles counting as longer, planetary,
  interplanar, unlimited, none), and a choice of ranges or durations gives each option's value; a variable
  casting time gives every action count it spans; targets are single, multiple, allies and self (the caster);
  defence is attack (the `attack` trait or against AC) or the save; duration is its largest unit, rolled ones
  included, with a week or more as long, and `varies` as its own value. Absence is a value (no range, no area,
  instant), not unknown. Entries of other kinds give a kind's facets no value, so picking one keeps only that kind.
- Feats and actions share the action cost and skill facets, so a mixed list filters both alike. Action cost is a
  glyph, `variable` (any `upTo`) or `passive` (no cost, or a feat without an `action`). Skill reads `skills` (a
  feat's and its action's); every Lore is one `lore`. With none named, a skill feat or an entry with the `skill`
  trait is unknown and any other is `none`. Archetype is the feat's `archetype`, unknown for an `archetype`-trait
  feat without one; other feats give no value. Mode is `exploration` or `downtime` from those traits, else
  `encounter` (`action-facet-values.ts`; [ADR-0025](../adr/0025-feat-and-action-facet-fields.md)).
- Every equipment kind (weapon, armour, shield, equipment, consumable, rune, treasure, kit) shares one facet
  set, so a mixed list filters alike (`equipment-facet-values.ts`). Price is a range in copper over the printed
  price, a batch's ("1 sp for 10") included; no price is unknown. Bulk is a range in tenths, so negligible is 0,
  light 1 and 1 Bulk 10; the facet's `scale` (10) tells a UI to show it in Bulk, and a kit's Bulk is unknown.
  `scale` is for display only: URL bounds stay in the stored unit, so `f.bulk=..10` is up to 1 Bulk and
  `f.price=..100` up to 1 gp.
  Usage is armour worn, a shield held and a rune etched, else the item's usage (unknown when left out); treasure
  and kits give none. Magical is the `magical` trait or a tradition trait in its place; consumable is the
  `consumable` kind or trait (an alchemical bomb is a weapon). Damage type is one facet shared with spells, a
  weapon's persistent damage included and a weapon that deals no damage (a glue bomb) giving only that
  ([ADR-0027](../adr/0027-equipment-facet-units.md)).
- A facet that reads only some of the kinds it is listed for names them in `appliesTo` (weapon group: weapons;
  armour category: armour; damage type: spells and weapons), so a UI can hide it when the list holds none.
- **Available to you** is a preset made from the character: level at most the character's (or the slot's level
  for a feat slot), the class and ancestry traits the slot asks for, the traditions of the character's
  spellcasting entries, prerequisites not false, unique entries and the `artifact` trait hidden. Unknown
  prerequisites stay in the list with a marker. The preset is a starting point: every facet in it can be changed.
  A spell slot's preset is its rank or lower (a cantrip slot's, cantrips) and the tradition of the entry that owns it,
  none for a pool's slot or a deity's spell, which take theirs whatever the tradition. A toggle shows everything the slot
  offers, and that ask is in the URL beside the slot's filters (`f.<slot>=all`).

## Localisation

Names, descriptions, summaries and rule element labels are translatable; mechanics are not. Text lives in
`content_entry_texts (entry_id, locale, field, text)` (one row per locale and field, unique together, with its own
`id` for the audit log), with `en` as the source and per-field fallback, marked in the UI when a fallback is shown.
The seed writes each official entry's `description` as an `en` row beside its `data`, and removes the row when the
entry loses its description; it never touches another locale's rows. Description bundles are built from the pack's
entries and the locale's rows (`name` and `description` fields; `ContentLocale` is any two or three letter tag, wider
than the UI's `Locale`, so content can exist before a UI catalogue does). Homebrew authors can add translations for
their packs. Community Foundry translation modules (Babele-based) can be imported as text-only packs keyed by
Foundry id. See [ADR-0009](../adr/0009-i18n-and-lazy-loading.md).

## Foundry import

`tools/content-import` bootstraps official packs from [foundryvtt/pf2e](https://github.com/foundryvtt/pf2e) at a
pinned release. Their entries already carry rule elements, predicates, traits and
`publication { title, license, remaster }`. The import is a one-off per pack (ADR-0031): once a pack's import PR
merges, the committed JSON is the source of truth, and enrichment, corrections and errata are edits to it.

```mermaid
flowchart LR
  F[Foundry pf2e packs<br/>pinned tag] --> S[Select<br/>remaster, target books]
  S --> T[Translate<br/>schema + rule elements]
  T --> L[Resolve i18n labels<br/>lang/*en.json]
  L --> R[HTML + enrichers<br/>to RichText]
  R --> V[Validate<br/>zod, refs resolve]
  V --> O[content/packs JSON<br/>+ content/import backlog]
  O -. once, then by hand .-> E[Enrich and correct<br/>page, AoN URL, errata]
```

- **One-off.** The importer writes a pack that does not exist yet, or replaces one as a whole before its import
  PR merges. It never merges into a pack that has been edited by hand, and no CI job re-runs it.
- **Selection.** Only `publication.remaster === true`, ORC-licensed entries from the target books, and the OGL
  entries of the pre-remaster ("legacy") books the book registry flags: `Book.legacy` is `whole` for a book taken in full
  and `listed` for one taken only for the items `OGL_ENTRIES` names, and the importer reads both from `books.json`,
  so adding a legacy book is registry data plus its notice. Any other legacy content is skipped.
  Foundry updated remastered entries in place and marks no replacements (none at `pf2e-8.6.0`), so imported
  entries carry no `supersedes`; it stays for homebrew overrides and enrichment.
  `just aon-pages` keeps AoN's `remaster_id` for a legacy entry in `content/aon/supersedes/<book>.json`, and
  `just content-supersedes` sets `supersedes` on the remaster entry when both entries cite their AoN URL (a legacy
  entry without one stays unlinked). Legacy entries that a remaster entry replaces are to be imported from a second,
  pre-remaster pin (`5.16.1`), selected by the `supersedes` files' names, because Foundry 8.6.0 rewrote them in place
  (ADR-0077). Target books are a CLI argument;
  Foundry's publication title maps to a registered book in `libs/interop/foundry`. Item packs,
  journals and actor packs are read, and only item types with a Pioneer kind (`campaignFeature`, for one, has none);
  journals only for the archetypes Foundry keeps as pages. `selectCreatures` takes the `npc` actors of the target
  books (Monster Core and the adventure bestiaries use `npc` for every creature) under the item rules: remaster, ORC,
  a registered book. Hazard actors are skipped as `hazard`, other actor types as `unsupported-type`. A creature's
  role is `npc` when its pack is NPC Core or the NPC gallery, else `monster`. `--dry-run` prints the creatures a
  book would bring by level and role, what it would skip, and the actor fields and item types the stat block has
  no home for. A selected creature is presented to the item pipeline as an `npc` document (`creatureEntry`: its
  publication, level and traits moved up to where an item keeps them, its public notes as the description, no rule
  elements) and files under `creature:<slug>`, with a Foundry UUID naming it an `Actor`. `translateCreature` builds the
  core statistics: `role`, `size`, `perception`, `attributes` (the `abilities` modifiers), `armorClass`, `saves`,
  `hitPoints` (`attributes.hp.max`), the IWR lists, the land `speed` (0 for a creature with none, a banshee) and the
  other `speeds`, `skills` (`system.skills`, less the Lores, which are embedded items), `senses` and `languages`. The
  creatures' traits, languages and senses add to the `core-rules` vocabulary as an item's do. What the stat block has no
  home for goes to the backlog with its field and raw value: a `details` or `saveDetail` note, `attributes.allSaves`,
  a resistance's `doubleVs`, a weakness or resistance to a material or a kind of damage that is not a damage type
  (`cold-iron`), and focus `resources`. The coverage report adds the creatures per role and level.
  The actor's embedded items make the rest of the stat block: `melee` items are `strikes` (the printed bonus, damage
  parts parsed from `4d12+19`, `reach-30` and `range-increment-60` as `reach` and `increment`, and the attack effects
  named from Foundry's lang table or the ability they point at); `action` items are `abilities` (cost, trigger,
  requirements and frequency read from the description once its `@Localize` glossary text expands, the rest as rich
  text, and the item's rule elements through the usual translators, with the untranslated ones in the backlog);
  `spellcastingEntry` items with the `spell` items placed in them are `spellcasting`, each spell resolved by name to a
  spell entry (a "(Constant)" or "(At Will)" qualifier is read off the name; a spell no loaded pack has is reported
  by name); `lore` items join `skills`; carried gear links to its equipment entry (reported by name when none
  exists); and `condition` items are `conditions`. A persistent damage part, a damage formula longer than dice plus a
  flat bonus, and an `effect` item are reported, not translated.
  `just content-import --pack player-core --book player-core --dry-run` prints what would be imported by Foundry
  type and book, what is skipped and why, what did not translate, what pack output leaves out, and the coverage
  table. A run that writes needs `--apply-rules` (below), `--creatures` or `--append-entries`: the import never
  replaces a committed pack.
  `--creatures` adds the target book's creatures to its committed pack as `creature.json` entries and their backlog
  items to the pack's backlog, keeping any creature already committed; nothing else in the pack changes. It is how the
  legacy books' creatures came in (Bestiary 1 to 3, Book of the Dead, Gamemastery Guide NPCs, Impossible Lands): the
  `npc` actors read their book from `system.details.publication`, and `selectCreatures` takes a book once the registry
  flags it `legacy`. Hazards (until the hazard kind exists), characters, vehicles, armies and familiars stay out.
  `--append-entries` adds the entries the committed backlog lists as left out (`no-kind-data`, `unresolved-reference`)
  that the import now translates, in their kind files, and swaps their backlog items for the import's. Committed
  entries are written back as read and every other backlog item stays.
- **Translation.** One translator per Foundry rule element key. Untranslatable elements, unresolved labels and
  links, and fields with no place in a schema go to the pack's backlog, `content/import/<pack>.json`, with the
  entry and Foundry's raw JSON; the entry is imported without them. The backlog is committed with the pack and is
  the work list for engine and translator stories.
- **Applying a translator to a committed pack.** Re-running the import would replace a pack's later corrections, so
  once a translator covers more rule elements, `just content-import --pack <pack> --book <book> --apply-rules
FlatModifier` appends the import's rules of the keys named to the committed entries the backlog lists with a gap of
  one of them, and clears those gaps from the backlog. Rules of other keys, and entries with no such gap, stay.
- **Applying check outcomes to a committed pack.** `--apply-outcomes` adds the `outcomes` the import builds for a check
  (`check-outcomes.ts`) to the same check in the committed description, by inserting the key into the file's text so
  every other byte stays as it was (`apply-outcomes.ts`). A description takes them only when it equals the import's
  apart from outcomes; one that differs was fixed by hand and is skipped and named. A basic check, a check with outcomes
  already, and identical checks the import gives different outcomes are left alone and counted. Without outcomes the
  packs are the same as before the run, and a second run changes nothing.
- **Modifiers and predicates.** A `FlatModifier`'s `selector` becomes `selectors`: a skill or save by its statistic
  (`diplomacy` is `skill:diplomacy`, `reflex` is `save:reflex`), any other (`saving-throw`, `ac`, `melee-damage`) as it
  is. An omitted `type` is `untyped`, and `hideIfDisabled` is dropped. A roll option Foundry writes bare (`poison`,
  `devils-bargain`) gets the `option:` namespace in every element's predicate, as Pioneer's roll options need one;
  `option` is not a known namespace, so such a statement reads as situational. An `AdjustModifier`'s `selector` is
  read the same way. `removeAfterRoll`, `requiresEquipped`, `relabel`, `maxApplications`, a
  damage category and a selector built from the item (`{item|id}-damage`) have no Pioneer meaning yet and stay in the
  backlog.
- **Roll options.** A `RollOption`'s `option` gets the same `option:` namespace when bare, its `domain` is read as a
  selector (`performance` is `skill:performance`), its `label` is the toggle's `display.label`, and a suboption
  labelled `{item|name}` takes its item's name. `alwaysActive`, `placement` and `phase` only steer Foundry's sheet
  and are dropped. `mergeable` (suboptions pooled across items into one choice) is carried as a flag; the engine
  does not pool yet (#817). `disabledIf`, a `toggleable` that is not a flag (`totm`), `count`, `requiresEquipped` and an
  option read from an actor flag have no Pioneer meaning yet and stay in the backlog.
- **Choice sets.** A `ChoiceSet`'s camel-case `flag` becomes a slug (`fighterSkill` is `fighter-skill`), and one with no
  flag takes the slug of its item, as Foundry does. A choice's numeric value is text, its predicate reads bare roll
  options as above, and its icon and the set's `adjustName` are dropped. `choices` as a list, a query by `itemType`
  (`feat`, `action`, `spell`, `weapon`, `shield`, `heritage`, `ancestry`) with a `filter`, and the `skills` config
  are translated; a `rollOption` may be a namespace of its own (`kinetic-gate:initial`). A pick that has no
  `rollOption` and that no translated element reads (a skill chosen for a rank raise whose rule is still in the
  backlog) stays in the backlog with the rules that would read it, as it would ask the player for nothing. A choice
  with an object value, an unlabelled pick of an item, another config (`damageTypes`), a query of the deity (the root
  slot replaces it), `slugsAsValues`, `allowedDrops`, `actorFlag` and `slug` stay in the backlog. A pack's rules for
  the pick (`Proficiency`, `GrantItem`) are taken with it, as in
  `--apply-rules ChoiceSet,Proficiency,ActiveEffectLike,GrantItem`.
- **Defences.** A `Resistance`, `Weakness` or `Immunity` takes its `type` as a list, with Foundry's `all-damage` as the
  `all` group; a formula `value`, `exceptions` and a predicate are read as for any element. A type picked by a
  `ChoiceSet` (`{item|flags...}`), a `custom` type with its own `definition`, a type that is a damage trait rather
  than a damage type (`holy`, `unholy`, `silver`), `doubleVs`, `mode`, a value read from the actor's flags and the
  `exceptions` of an `Immunity` have no Pioneer meaning yet and stay in the backlog. `area-damage` and `splash-damage`
  are targets, as the damage types are.
- **Item alterations.** An `ItemAlteration` reaches the items its `itemType` (`item:type:spell`) and the statements of
  its predicate that read only the item (`item:slug:...`, `item:equipped`) pick out, as `items`; the rest of the
  predicate stays the element's. Only the `traits`, `hardness` and `ac-bonus` properties with a literal value are
  translated. An alteration of the item that holds it (`itemId`), the other properties (`description`, `other-tags`,
  `area-size`, `runes-*`, `name`, `bulk` and the like) and a value read from the actor or a pick stay in the backlog.
- **Damage dice.** A `DamageDice` takes its `selector` as `selectors` and a formula `diceNumber` in Pioneer's
  reference spelling, and drops `hideIfDisabled`; `diceNumber`, `dieSize`, `damageType`, `category`
  (`persistent`, `precision`, `splash`), `critical`, `override` (of the damage type), `slug` and a predicate are read as
  Foundry writes them. A `DamageAlteration` of `dice-number` or `damage-type` needs no change. A selector built from
  the item (`{item|id}-damage`), a type or dice read from a pick or the item, and a formula Pioneer cannot read stay in
  the backlog.
- **Notes.** A `Note` takes its `selector` as `selectors`; its `text` becomes rich text as a description does (plain
  text as a paragraph, `@Localize` inlined), and a title of `{item|name}` is the item's name. `outcome` and a predicate
  stand. A title or text read from the item (`{item|description}`), a selector built from the item (`{item|_id}-damage`)
  and text with unresolved lang keys stay in the backlog.
- **Base speeds.** A `BaseSpeed` becomes a `Change` that upgrades `speed:<type>` for `land`, `burrow`, `climb`, `fly`
  or `swim`: it raises a speed to its value and never lowers one. `value` and a predicate stand. A selector built from a
  pick (`{item|flags.system.rulesSelections.speed}`) and a value read from the actor's land Speed
  (`@actor.system.movement.speeds.land.value`, which is the Speed after modifiers, not the base `@stat.speed.land`)
  stay in the backlog.
- **Healing.** `FastHealing` and `TempHP` carry over with their `value` (a number, or a formula of the item or the actor
  level), a predicate, and for `FastHealing` its `type` (fast healing or regeneration) and `deactivatedBy` damage types.
  A value read from the origin item (`@item.origin.level`), from a pick (`@item.flags.system.rulesSelections.rank`) or
  from another actor's attribute stays in the backlog, as does Foundry's `TempHP` `expiration`, which no content in the
  packs sets.
- **Strikes.** A `Strike` of an attack of its own drops `baseType`, `otherTags` and `img`, reads `range: null` as no
  range and `{ increment }` as the range increment, and is named by its `slug`, else its base type, else its label.
  Its damage is read as before; a dice count that is a formula, and one with no name to be had (a torch), stay in the
  backlog. An `AdjustStrike`'s `definition` (the weapons it reaches, by their roll options: `item:ranged`,
  `item:slug:longsword`) becomes `strikes`; `traits`, `materials`, `property-runes` and `range-increment` are
  translated. One aimed at a roll domain (`selectors`), and any whose `definition` or `value` is read from a pick or the
  item (`item:id:{item|_id}`, `{item|flags...}`), stay in the backlog, except a `definition` that names the pick of a
  `ChoiceSet` over owned items (`item:id:{pick}`, `item:slug:{pick}`), which becomes `item:picked:<flag>` (ADR-0075).
  Pioneer's engine reads `Strike` elements and applies `AdjustStrike` to equipped weapons' Strikes (`adjustStrike`),
  reading `strikes` against the weapon's roll options (`item:group`, `item:base`, `item:ranged`, its traits and slug).
  A property rune's `AdjustStrike` sets `etched: true` to reach only the weapon it is etched on, as `etched-damage`
  does for damage (Ghost Touch adds the `ghost-touch` rune to its weapon's Strike).
  `ItemAlteration` is applied (rules-engine.md, "Item alterations").
- **Size and traits.** A `CreatureSize` takes its `value` and `maximumSize` as Pioneer names a size (`sm` is `small`,
  `med` `medium`, `lg` `large`, `grg` `gargantuan`) or, as a number, as steps from the current size; `resizeEquipment` and
  `reach` (`override` or `add`) stand. A size or reach read from a pick stays in the backlog. An `ActorTraits` needs no
  change; one whose predicate compares with the item level (`{item|level}`) stays in the backlog.
- **Check shaping.** An `AdjustDegreeOfSuccess` (`adjustment` per degree or `all`, each `one-degree-better`,
  `to-success` and so on; `type` becomes `checkType`), a `RollTwice` (`keep` `higher` or `lower`) and a `SubstituteRoll`
  (`slug`, `value`, `label` as `display.label`) read their `selector` as `selectors`, as a modifier does. A
  `removeAfterRoll: false` is Foundry's default and is dropped; `true` (an effect spent by its roll) stays in the
  backlog, as does a `SubstituteRoll` whose skill is read from a `ChoiceSet` pick (Assurance).
- **Grants and auras.** A `GrantItem` takes Foundry's `preselectChoices` as `choices`, by the flag of the granted entry's
  `ChoiceSet` in Pioneer's spelling (a value read from a pick of the granting entry's own `ChoiceSet`,
  `{item|flags.system.rulesSelections.skill}`, is `{ choice: 'skill' }`, and the grant waits for that pick), and drops
  `nestUnderGranter` and `reevaluateOnUpdate`, as a Pioneer grant is derived and follows its predicate. A name-form
  compendium UUID (`…equipment-srd.Item.Holy Water`) resolves, when no entry keeps that document's UUID, to the one entry
  of the kinds its pack makes with the name's slug (never the bestiary glossary). Foundry's default of detaching a granted
  physical item is not read for a build entry (ancestry, background, class, feat, heritage and their features), whose grant
  stays derived unless it says `granter: detach`; an effect or condition granting one stays in the backlog. An `Aura`
  takes its `radius` (feet or a formula; `@item.badge.value` is `@item.value`), its `traits` and its `slug`, and each
  effect's `uuid` as the entry `effect` it resolves to, with `affects`, `includesSelf` and `events`. An effect that does
  not resolve, a predicate that reads the effect's origin (`{item|origin.signature}`) or its level, and Foundry's `level`
  and `value` on an aura stay in the backlog.
- **Dropped on purpose.** `TokenLight`, `TokenEffectIcon` and `TokenMark` only change a Foundry token (its light, the
  icon of an effect on it, a mark), and Pioneer has no token. The import drops them with the reason `token-only` and
  prints them apart from the untranslated rule elements; they are not in the backlog, so an entry whose only gap
  was one counts as having its rules translated. A light's bright and dim radii stay in the item's text and in the
  pinned release, for the light levels of
  [#685 feat(content): light levels and terrain contexts](https://github.com/DavidDudson/pioneer/issues/685).
  `--apply-rules` also clears a gap the import no longer reports, as for these, in an entry that gains no rule.
- **References across packs.** A compendium UUID naming a document an earlier import brought in resolves to that
  import's entry, found by the document's UUID in the entry's `externalIds.foundry`, never by name or slug: a Divine
  Mysteries deity's Player Core spells. A reference to a book not imported yet
  goes to the backlog as an unresolved reference.
- **Labels.** Foundry writes much of its text as lang keys (`PF2E.SpecificRule.Prompt.Skill`). They resolve against
  Foundry's English lang tables, every `en` file `system.pf2e.json` lists (`en.json`, `action-en.json`,
  `re-en.json`, `kingmaker-en.json`), merged in that order as Foundry loads them, a later string winning and dotted
  keys nested. Any string in a rule element that is wholly a key is resolved before the element is translated:
  ChoiceSet prompts and choice labels, RollOption suboption labels, and Foundry's base `label`, which becomes
  `display.label`. `@Localize[key]` in a description is replaced by the key's text before the HTML is read, as
  Foundry inlines it, enrichers and all. Foundry fills `{item}` with the document's name, and so does the import;
  `{actor}`, `{origin}` and a key built from an injected property (`{actor|class.slug}`) are only known at play. A
  key with no English text, or only play can fill, is reported by reason and key and its text left out (a
  `@Localize` keeps its label), never written as the key; an element that needs that text, such as a choice
  without its label, goes to the backlog as it was. The backlog keeps Foundry's raw JSON, keys included.
- **Descriptions.** Foundry's HTML becomes rich text (`htmlToRichText`): paragraphs, headings (`h4` and deeper
  clamped to level 3), lists, tables (a `thead` row, or a first row of only `th`, is the header), rules, line
  breaks, and `strong`/`b` and `em`/`i` marks. Whitespace collapses as a browser would. Any other element
  (`span`, `section`) and every attribute is reported by name, and its text kept without the markup; content a
  table has no place for follows the table. `script`, `style` and similar are reported and dropped with their
  content. A description too big or deep for `RichText`'s bounds is flattened to plain paragraphs and reported. The
  parser is htmlparser2, not jsdom, so `libs/interop/foundry` stays `platform:any`. Action glyph spans
  (`<span class="action-glyph">2</span>`) become `ActionCost` nodes.
- **Enrichers.** Foundry's inline enrichers in description text become inline nodes, in a second pass once every
  selected document has its entry id, so links between entries resolve in either order:
  - `@UUID[Compendium.pf2e.<pack>.Item.<id or name>]{label}` and the action macro `[[/act <slug>]]` are a `Ref` to
    the imported entry, with the label unless it only repeats the target's name. A target outside the import is its
    label, else Foundry's name for it, as text.
  - `@Check` is a `Check`. Statistics become selectors: saves `save:<save>`, skills `skill:<skill>`, Lores
    `skill:lore:<topic>`, `perception`, and `flat` for a flat check. `against:` (or `defense:`) names a DC: `class`
    and each class slug `class-dc`, `spell` `spell-dc`, `class-spell` `class-or-spell-dc` (Foundry's higher of the
    two), `ac` and `armor` `ac`, otherwise the statistic's selector. That DC belongs to whoever does not roll
    (`rollerRole`, by default the target for a save and the origin otherwise), and a `Check`'s DC is the reader's
    own, so it is kept only when the target rolls; a check the reader rolls against a target's DC drops it (dropped
    on purpose, below). A whole-number `dc` plus any `adjustment`, `basic` on a save, namespaced `options`
    (`inflicts:frightened`) and the label carry over.
  - `@Damage` and typed inline rolls (`[[/r 2d6[fire]]]`) are `Damage`: one instance per comma-separated part, its
    `[type,category]` flavour read into a damage type, `persistent` or `splash` (also an inner `[splash]` around
    the whole formula, `(1[splash])`; one around part of it does not translate), with `healing` and `untyped`
    understood. Formula references translate through `fromFoundryPath`.
  - `@Template` is a `Template`; Foundry's label is dropped, since the node renders the area in the reader's units.
  - An inline roll of a whole number of rounds, minutes, hours or days is a `Duration`. Any other roll reads as its
    label, else its formula, since rich text has no roll node; one whose formula reads the actor or item is reported.
  - What has no place in a node and is not worth one is **dropped on purpose**, with a reason, and listed apart from
    the gaps (`droppedEnrichers` in the dry-run report; never in a pack's backlog):
    - `no-node`: the node has no field for it: a check's or damage's `traits`, a damage roll's `options`, the DC,
      statistic or variant (`dc=`, `skill=`, `statistic=`, `variant=`) an action macro is run with, a check the
      reader rolls against a target's DC.
    - `presentation`: it only tags or styles Foundry's page: the unnamespaced options `area-effect` and
      `damaging-effect`, a table's `class`.
    - `reads-actor`: it reads the actor, item or kingdom the description is written for, which a description
      has none of: a DC of `@self.level` or `resolve(@kingdom.control.dc)`, a damage formula over `@item.rank`.
  - `@Embed[<uuid> inline]` copies another document's text; Pioneer links to the entry instead, so it reads as the
    `@UUID` link would: a `Ref` when the target is imported, else reported by pack.
  - What is left, and has a fix in view, is reported by enricher and parameter (`@UUID[spell-effects]`, an
    untranslatable damage type, a shape Pioneer lacks). An enricher that does not translate keeps its label as text,
    else what Foundry would show: the target's name, the statistic's words, the area (`20-foot burst`) or the
    formula. An action macro for an action another official pack imported resolves through that pack's entries.
    `@Localize` is inlined before this pass (Labels, above). Parameters that only change how Foundry shows a roll
    (`showDC`, `name`, `immutable`, `targetOwner`, `shortLabel`) are ignored.
- **Kind data.** Every Foundry type is filed under a kind (`FOUNDRY_TYPE_KINDS`), a feat of category `classfeature`
  under `class-feature`, one of category `ancestryfeature` under `ancestry-feature`, a spell with `ritual` data under
  `ritual` and equipment with an `etched-onto-…` usage under `rune` (`documentKind`); kind data is built for the kinds
  with a translator (`TRANSLATORS`): the rules core kinds `action` and `condition`, and the build, magic, effect and
  equipment kinds below. An action's cost comes from `actionType` and `actions`, its frequency period from Foundry's
  words or ISO 8601 durations (`PT1H` is `hour`), and its `trigger` and `requirementsText` from the description's labelled
  paragraphs, translated as descriptions are so their links and inline checks stay. A condition's `implies` is its
  unpredicated `GrantItem`s of conditions, so it lists exactly what its rules grant; its duration, active and removable
  flags are instance state and Foundry's back links are derived, so neither is carried. A set `system` field with no
  place in the schema, a value with no mapping, a spell's cost or requirements with links or enrichers, a reference to
  nothing selected, and data the kind's schema rejects are reported against the entry, never guessed.
- **Build kind data.** Fields Foundry and Pioneer spell alike carry over and the schema checks them; the rest map:
  - An ancestry's sizes (`med` is `medium`), boosts and flaws (Foundry's numbered slots, in order), and its
    languages and vision as `language` and `sense` entries by slug (`normal` vision is none). Its `items` (ancestry
    features) are `GrantItem`s, and it opens its ancestry feat slots (`ancestry-feat-<level>`, feats with its trait)
    on Player Core's schedule. `hands` is reported unless it is two. A heritage's ancestry resolves by UUID among
    the selected documents, else by slug among the other packs'; a versatile heritage has none.
  - A background's boosts; its `trainedSkills` become `Proficiency` elements (`Scribing Lore` is
    `skill:lore:scribing`, its statistic a vocabulary entry) and its `items` (the skill feat) `GrantItem`s.
  - A class's `keyAbility`, `hp` and `trainedSkills.additional`, and its progression as rule elements: a
    `Proficiency` per starting rank above untrained (perception, saves, attack and defence categories, skills, and
    `class-dc` trained, which Foundry gives every class), a `GrantItem` per class feature from its level, and feat
    slots: at each level of `classFeatLevels`, `generalFeatLevels` and `skillFeatLevels` (Player Core's when
    Foundry gives none) a `ChoiceSet` flagged `<class|general|skill>-feat-<level>` querying feats with the class's
    trait, `general` or `skill` up to the character's level, with the `GrantItem` of its pick. Later ranks come
    from the class features that raise them, as in Foundry. The one Player Core classes grant that is not Player
    Core's, Perception Expertise (Rage of Elements, no rules of its own), is a `Proficiency` raising `perception` to
    expert from the level the class grants it. Ancestry feat slots are the ancestry's, so a class
    whose `ancestryFeatLevels` depart from Player Core's is reported. A class's `skillIncreaseLevels` is kept as data
    (Player Core's when Foundry gives none); attribute boosts are the character's own slots. `spellcasting` is the
    starting rank of the character's one spellcasting rank (ADR-0040). `attacks.other` (a named weapon group) is
    reported. Player Core's classes name their `subclass` tag, which Foundry marks nowhere.
  - A feat's `category`, `prerequisites` as one paragraph of their text, `onlyLevel1`, `maxTakable` (Foundry's
    explicit `null` is `unlimited`, absent once), and `action` when it is used as one, read as an `action` item is
    with `actionCategory` as its category; action data its schema rejects (a reaction with no trigger) is
    reported and left off, the feat kept. A class feature has `action`, its `otherTags` as `tags` and its
    `subfeatures.keyOptions` as `keyAttributeOptions`; a subclass
    `ChoiceSet` (a filter of `item:tag:` terms alone, with a `GrantItem` of `{item|flags.system.rulesSelections.<flag>}`)
    becomes a class-feature query and a grant of its pick, its camel-case flag a slug.
    An ancestry feature (`ancestryfeature`) has `action`, as a class feature does; feature categories with no kind
    (`calling` and the rest) are reported and have no data; a feat's, class feature's or ancestry feature's
    `subfeatures.senses` become `Sense` elements, as a `Sense` rule does (below), and its
    `subfeatures.languages` a `Language` element, as does an `ActiveEffectLike` adding a whole number to
    `system.build.languages.max` (one adding a formula stays in the backlog), with no `access`, so common until set by
    hand. Its `subfeatures.proficiencies` become a `Proficiency` per key, with the class's selectors (armour
    categories `defense:<category>`, weapon categories `attack:<category>`, saves `save:<save>`, `perception`,
    `spellcasting`) and rank 1 to 4 as trained to legendary; a class's slug is `class-dc`, and the attribute a
    dedication's class DC uses instead of the key attribute (Rogue Dedication's `dex`) is reported, since there is one
    class DC. A key naming no statistic or imported class is reported. An `ActiveEffectLike` upgrading
    `system.skills.<skill>.rank` of one of the sixteen skills to a fixed rank is a `Proficiency` on `skill:<skill>`,
    predicate kept, or on the skill a `ChoiceSet` on the same item stored when the path is
    `system.skills.{item|flags.system.rulesSelections.<flag>}.rank`
    ([ADR-0053](../adr/0053-proficiency-selector-follows-a-choice.md)); a Lore, a formula value (a Lore feat's
    level-scaled override) or an override stays in the backlog. The same upgrade of
    `system.proficiencies.attacks.<category>.rank` (`unarmed`, `simple`, `martial`, `advanced`),
    `system.proficiencies.defenses.<category>.rank` (`unarmored`, `light`, `medium`, `heavy`) and
    `system.proficiencies.spellcasting.rank` is a `Proficiency` on `attack:<category>`, `defense:<category>` or
    `spellcasting`; a base weapon (`weapon-base-club`), a pick, a formula rank and a `self:level` predicate stay in
    the backlog. An `ActiveEffectLike` adding to or upgrading a number Pioneer derives is a `Change` on that
    statistic, predicate
    kept and Foundry's `phase` dropped: `system.attributes.reach.base` is `reach` (Bendy Arm Mutagen) and
    `system.attributes.dying.max` is `dying-max` (Mortalis Coin). A boolean (`system.attributes.flanking.flankable`)
    or a formula value stays in the backlog, as does a path with no statistic yet (`system.attributes.hp.recoveryAddend`,
    `system.attributes.shield.*`, `inventory.bulk.*`). A path under `flags.system.` only feeds another rule element's
    Foundry-side formula or predicate (`rageTempHP`, `cloisterRobeResistance`, `ancestralGeometry`,
    `spellheart.tomeOfRestorativeCleansing`), which Pioneer writes as a typed element instead, so these are dropped by
    design once that element exists and stay in the backlog until then. Its other `subfeatures`
    (`suppressedFeatures`, and key attribute options on any but a class feature) are reported by name
    (`subfeatures.suppressedFeatures`).
  - Player Core's casters get their spellcasting entries and rank raises by entry slug, since Foundry records neither
    ([ADR-0040](../adr/0040-spellcasting-entries-are-rule-elements.md)): a `SpellcastingEntry` on the bard, cleric,
    druid and wizard spellcasting features, each witch patron (in its tradition) and the bard, cleric, druid and
    wizard dedications; `Proficiency` raises keyed to the Spellcaster features, a cleric's doctrine and level, and the
    archetypes' Expert and Master Spellcasting feats. A witch dedication's tradition is its patron's, which Foundry
    leaves to the player, so it is reported.
  - Their spell slots too, which Foundry keeps nowhere
    ([ADR-0041](../adr/0041-spell-slots-are-rule-elements.md)): `SpellSlots` elements for Player Core's shared
    spells-per-day table on each caster's spellcasting feature, Divine Font's pool, the curriculum pool of every
    school but Unified Magical Theory, the dedications' cantrips and the archetypes' Basic, Expert and Master
    Spellcasting slots. What the pools take is `PoolSpells`
    ([ADR-0045](../adr/0045-pool-spells-are-rule-elements.md)): heal or harm by the font Divine Font's `ChoiceSet`
    picks (translated with both fonts offered, since the deity predicates would hide them), and each school's
    curriculum by slug.
  - Signature Spells gets a `SignatureSpells` naming the bard's entry, Player Core's only spontaneous class
    ([ADR-0047](../adr/0047-signature-spells-are-rule-elements.md)); Player Core 2's oracle and sorcerer add theirs, and later books add their classes' entries.
  - Player Core 2's sorcerer and oracle get a spontaneous entry and the same slot table with a slot more of each rank, and
    their bloodlines and mysteries a `RepertoireSpells` of the sorcerous gifts and granted spells
    ([ADR-0062](../adr/0062-repertoire-spells-are-a-rule-element.md)): the bloodline gives the sorcerer's tradition, a
    draconic exemplar and an elemental influence are a `ChoiceSet` whose pick gates the entry and the gifts it adds.
  - Player Core's focus spells get a focus entry and `FocusSpells` per feature or feat that grants them, from their text
    ([ADR-0050](../adr/0050-focus-spells-are-rule-elements.md)); a choice of focus spells (Domain Initiate's domain,
    a warden spell, Hex Spells' hex) is a `ChoiceSet` with a `FocusSpells` per option. Domains' spells come from the
    domains journal.
  - A deity's singular fields (`attribute`, `skill`) map to `attributes` and `skills:` selectors, and its spells,
    keyed by rank, to one `spell` entry each.
  - A kit's items by UUID with their quantities, a container's one level deep (deeper is reported), and its price
    with the coins it charges.
- **Magic and effect kind data.** Foundry writes a spell's casting time, range, targets and duration as English;
  each maps when its whole wording does, and otherwise is reported and left out (ADR-0021). A casting time that does
  not map leaves the spell without data.
  - Casting times are glyph counts (`2`), `reaction`, `free`, a choice (`1 to 3`, `1 or 2`) or a count of rounds
    to years. Ranges are feet, miles (`1 mile`, `half a mile`), `touch`, `planetary`, `interplanar`, `unlimited`
    or a choice of them joined by `or`; `varies` and `see text` (variants, #545) are reported. Targets are
    counts (`up to`, `one`, `1 to 3` and `1 or 2` as up to, `any number of` and `1 or more` as `any`, `all … in
range` and `… in the area` as `all`, `the triggering`) of creatures, objects, allies, enemies, corpses,
    weapons, items, spell effects and the caster's companions (`your animal companion`, `your familiar`), with the
    qualifiers `willing`, `living`, `dead`, `dying`, `sleeping`, `falling`, `flying`, `corporeal`, `unattended` and
    `magic`, alternatives joined by `or` (a later one without a count takes the first's), creature types and
    planar traits as a creature with the trait (`1 animal`, `1 extraplanar creature`), `you and …` and `you or …`
    as `you`, and `… and …` as `plus`. Wordings with a condition the schema can't hold (`1 creature you know by
name`, `of 13th level or lower`) and `1 or 10` (two counts, not a range) are reported. Durations
    are a count of a unit (sustained up to it when Foundry's `sustained` is set), `up to` one, rolled dice of a
    unit, `sustained` alone, `unlimited`, one of the `until` wordings, `varies` for `varies`, `see text`, `see
below` and `1 or more rounds`, or a choice of those joined by `or` (`sustained up to` marking a sustained side).
    Wordings with a condition (`until used`, `until full tribute is paid`) are reported. An area is Foundry's `type`
    and `value`, with its `details` as plain rich text unless they only restate the area (`20-foot-radius
burst`, `15-foot emanation centered on you`); a shape Pioneer lacks is reported.
  - A spell's `save` becomes a `save:` selector, and its `passive` defence `against` (`ac`, or `<save>-dc` as the
    save's selector). Traditions are `traits.traditions`. Damage parts keep Foundry's record key, lower-cased to a
    slug; an `untyped` part has no damage type, `applyMod` adds `@spellcasting.attr` to the formula and `materials`
    carry over. Foundry also writes `untyped` for a type the caster chooses, with an overlay setting each choice
    (Gouging Claw); such a part stays untyped and each variant sets its type, while one with a type Pioneer lacks is
    reported and left out, with what heightening adds to it. Draconic Barrage chooses its type with no overlay and is
    left out by hand.
    Interval heightening carries over (an area step of 0 is none); fixed heightening maps each rank's casting time,
    traits, range, area, target, duration and damage (laid over the spell's part of the same key), and reports anything
    else it changes. `overlays` become `variants`, in Foundry's `sort` order: an `override` overlay maps its time, range,
    area, target, duration, defence, damage (laid over the spell's parts by key) and heightening (laid over the
    spell's), and reports the rest (`traits`, `rules`), a defence, range or target it removes (a variant can't), and an
    overlay of any other type. An overlay that sets nothing Pioneer maps is left out. `cost` and `requirements` are
    rich text when they are plain words.
  - A ritual's casting fields map as a spell's. Its primary check is the skills Foundry lists (a Lore by topic,
    `Legal Lore` is `skill:lore:legal`; `Lore (any)` is `skill:lore`, `Lore (related to …)` adds `loreRelatedTo`) at
    the rank they name, or at a rank each when they differ; a leading `DC 30` is its `dc` and `as determined by the
tradition of spell cast in the ritual` its `pick`. Its secondary checks are separated by `;` where Foundry uses
    one, else by commas, each a choice of skills joined by `or`; a note `(whichever is used for the primary check)` or
    `(whichever isn't used …)` is the check's `pick`, and keeps a comma list before it as one check. A note after a rank
    (`expert; you must be a demon`) is the check's `note`, and `mythic` is a rank of its own. A list ending in `or`
    (`Diplomacy, Intimidation, or Society`) is one check of alternatives. Any wording that still does not map is kept
    as the check's text rather than reported.
  - An effect's `category` is its pack's (`spell-effects` is `spell`, likewise `feat`, `equipment` and `other`;
    `campaign-effects`, the GM's, is `other` rather than a category of its own); one from any other pack is reported.
    Its duration is a count of rounds to days with Foundry's `expiry` and `sustained`, a `turn` for a count of none
    that expires at a turn's start or end, `encounter` or `unlimited`; any other count of none is reported. A counter
    badge carries over, and a formula badge's `value` is its `formula`. `start`, `tokenIcon`, `unidentified`
    and `context` are play state and are not carried.
- **Equipment kind data.** Foundry's `ammo` items are consumables of the `ammunition` category, its `backpack` items
  equipment with a `container`, and equipment with an `etched-onto-…` usage a `rune` (ADR-0023).
  - Every physical kind: the price's paid coins, with `per` for a batch; Bulk 0 as `negligible`, 0.1 as `light` and
    a whole number as itself (any other value leaves the item without data), with `bulkPer` the stack Foundry keeps in
    code (ten arrows, bolts, sling bullets, blowgun darts, wooden taws or rounds; a thousand coins; two thousand gems);
    a size other than medium, hardness and Hit Points above 0, and a precious material. `quantity`, `containerId`,
    `equipped`, `identification`, `temporary` and current Hit Points are play state.
  - Usage: `held-in-one-hand`, `held-in-one-plus-hands` and `held-in-two-hands`; `worn` and `worn<slot>`
    (`worncloak` is slot `cloak`); `affixed-to-`, `attached-to-`, `applied-to-`, `installed-in-` and `installed-on-`
    with what follows as `to`; and `tattooed-on-the-body`, `implanted`, `carried` and `other`. Any other usage
    (`bonded`, `held-in-one-or-two-hands`) is reported.
  - A weapon's category, group, base item and damage (an empty `die` is flat damage; a bomb's persistent damage as
    a formula), splash damage, range, reload (`-` is none) and `ammo` as `ammunition`. `bonus` is a bomb's
    `itemBonus`; on a specific weapon it repeats the potency rune and says nothing, and one that differs is reported.
    `bonusDamage`, an `expend` other than 1 and `grade` are reported.
  - Armour's category, group, base item, AC bonus, Dexterity cap and Strength, with penalties negated. A shield's AC
    bonus, hardness and Hit Points (a shield with none has no data) and a reinforcing rune; property runes on one
    are reported. A specific weapon's or armour's fundamental grades and property runes, each Foundry key
    (`greaterFlaming`) resolved to its `rune` entry (`rune:flaming-greater`); `specific` repeats them and is not read.
  - A consumable's category, uses (more than one), `kept` when Foundry does not destroy it once spent (a wand), its
    damage or healing (`untyped` is reported and left out), and a scroll's or wand's embedded spell as its `spell`
    entry by slug at the rank Foundry casts it. Ammunition is fired as the kinds Foundry crafts it as, or its own
    kind; it fits any weapon that doesn't take a magazine when Foundry names none. `canBeAmmo` is reported.
  - Equipment's usage and apex attribute; a container's capacity, the Bulk it ignores however it is carried, and its
    Bulk held when that differs from worn. A capacity of 0 and a container whose contents Foundry does not stow
    (`stowing: false`, a sack) are reported. Treasure keeps its category.
  - A rune is fundamental when its slug is one of the potency, striking, resilient or reinforcing grades
    (`striking-greater` is grade 2), else property. Its usage gives the item it is etched onto and a restriction
    spelled out (`etched-onto-med-heavy-armor` is armour, `medium-or-heavy`); an alignment rune goes on a weapon
    without the opposite rune (`weapon-wo-holy-rune` is `without-unholy-rune`; Foundry's labels are swapped), read
    against the property runes already etched, and one naming no item leaves the rune without data. What a property
    rune does Foundry keeps in code, so its `rules` are not imported.
- **Archetypes.** Foundry keeps them as pages of the `Archetypes` journal, not items. A page whose dedication (a
  linked feat with the `dedication` trait and the page's name, so another archetype's dedication cited as a
  prerequisite is not taken) is imported becomes an `archetype` entry in the target pack: the page name, the page's
  introduction as its description, the dedication's rarity and source, the page's UUID in `externalIds.foundry`,
  and the class it is named after as `multiclass` when the dedication is `multiclass`. Each archetype feat belongs
  to the archetype whose page links it; of several, to the one whose dedication its prerequisites name. A page whose
  dedication is outside the import is left for that book's.
- **References.** Foundry links an item by compendium UUID ending in its id or its name
  (`Compendium.pf2e.conditionitems.Item.Off-Guard`), and a condition names what it overrides by slug. Both resolve
  to the selected documents' ids. A `GrantItem`'s `uuid` becomes its `item`, and Foundry's `inMemoryOnly` and
  `onDeleteActions` are dropped when the grant goes with its granter (`granter: cascade`, Foundry's default for an item
  that is not physical), since a grant is always derived. One that resolves to nothing, whose grantee outlives its
  granter (`detach`, the default for a physical item), or whose grantee takes its granter with it, stays untranslated.
  A grant whose only alteration overrides the granted condition's value with a number
  (`{ mode: override, property: badge-value, value: 2 }`) gets that number as its `value`; any other alteration, or a
  value read from a pick or the item, leaves it untranslated.
  A `Sense` rule's `selector` resolves to its `sense` entry as `sense`; Foundry ignores the acuity of a sense that
  fixes one and the range of an unlimited one, so those are left off. An unknown sense, a range read from a formula, or
  `force: true` leaves it untranslated.
- **Vocabulary.** Traits, languages, senses and damage types are not pack documents: Foundry defines them in config
  modules (`src/scripts/config/traits.ts`, `src/module/actor/creature/values.ts`, `src/module/system/damage/values.ts`),
  which build their tables with spreads and remeda. The CLI runs them with Bun from the verified archive, standing in
  for remeda and Foundry's build-time `SYSTEM_ID`. Only what the selected documents use is imported: their traits,
  ancestry languages, ancestry and heritage vision, `Sense` elements and feats' `subfeatures.senses`, and every Foundry
  damage type that is a Pioneer `DamageType`. Names come from `lang/*en.json`; each cites the book of the first document
  using it (damage types, the first target book). Vocabulary entries go into `core-rules`, beside the hand-authored
  rules core entries, slugged by kind like every entry (`trait:goblin`, `language:goblin`). One another official pack
  already has of the kind and name (the hand-authored languages and senses, or an earlier run's) is left to that entry.
  Secret languages (Wildsong) have no Pioneer rarity and `untyped` damage no `DamageType`; both are left out on
  purpose and neither is a backlog item. The alignment traits of legacy entries are mapped as the remaster did
  (`evil` to `unholy`, `good` to `holy`); `lawful` and `chaotic` have no counterpart and are dropped
  (`legacy-traits.ts`), on an entry's own traits and on a creature's strikes and abilities. Each Lore
  a background trains or a ritual checks, which Foundry keeps nowhere, gets its `statistic` entry the same way
  (`statistic:scribing-lore`, named as the first document naming it does; rules-engine.md, "Statistics are content").
  Pack output writes the new entries to `core-rules/imported/<pack>/<kind>.json`, beside, never into, the hand-authored
  `core-rules` files ([ADR-0033](../adr/0033-foundry-vocabularies-imported-into-core-rules.md)).
- **Later translators.** A translator that lands after its pack is imported is applied to the backlog: a command,
  built by Epic 2.6 (#21), translates the items it now covers into the committed entries and removes them from the
  backlog, keeping hand edits.
- **Pin.** `content/import/<pack>.json` also holds the pack's release tag and the SHA-256 of its archive
  (`{ "pin": { "tag", "sha256" }, "backlog" }`); the importer downloads the tag's source archive into
  `.data/foundry/` (gitignored), reuses it on later runs, and stops on a checksum mismatch. The pin is the pack's
  provenance for the Legal page and NOTICE.md. The backlog in the same file holds only selected entries' items, with
  art references stripped, and is never seeded, served or bundled.
- **Pack output.** Every translated entry, vocabulary and archetypes included, is parsed as a `ContentEntry`, and
  every id it holds must land on an entry in the output or in another official pack (`packOutput`). An entry with no
  kind data, or that the schema rejects, is left out. Leaving one out can strand others, so references are checked
  until none fails, and what references a left-out entry degrades as any link outside the import does: a rule
  element is dropped (a `GrantItem` of nothing stays untranslated), a `Ref` in rich text becomes its label, else the
  target's name, as text, and any other reference (a field of `data`) leaves the entry out too. Entries are written
  sorted by kind then slug, one `<kind>.json` per kind, with a `ContentEntry`'s key order, and formatted with
  bun fmt, so a re-run is a clean diff; the target pack's entry files are replaced whole, its `pack.json` kept. The
  catalog imports pack files statically (`json-packs.js`, `ogl-packs.js`, `orc-packs.js`), so the CLI names the files to
  register there and a test fails while any committed pack file is not.
- **Backlog.** `content/import/<pack>.json`'s `backlog` (`BacklogItem`), sorted by entry: per entry, its gaps (an
  untranslated rule element with Foundry's JSON, an unmapped field or value, an unresolved lang key, an enricher or
  markup kept as text, an unknown trait, a rule element dropped or a link unlinked for a left-out entry), and for a
  left-out entry why and Foundry's whole document; then documents that yield no entry, and vocabulary that does not
  translate. Art (`img`, `texture` and image paths) is stripped throughout.
- **Coverage report.** Per kind, over the committed packs and their backlog (`importCoverage`): entries, entries with
  every rule element translated (none untranslated or dropped), entries with nothing left in the backlog, entries
  with a page number, entries with an AoN link, and entries left out; then page coverage per book, actions with a
  `trigger` but no `triggerEvent`, and feats with `prerequisites` but no `prerequisitePredicate`. The importer prints
  the same table over its output. `bun run content:coverage` prints it, and CI runs it on PRs touching `content/` as
  the job summary and an artefact, never failing on it.
  Milestone exit criteria are written against these numbers ("fully translated" is nothing left in the backlog).
- **Ids.** Our ids stay UUIDv5 of `<pack>/<slug>`. The Foundry compendium UUID goes in `externalIds.foundry`,
  which is what makes Foundry export possible. The slug is the kind its Foundry type is filed under
  (`FOUNDRY_TYPE_KINDS`), then Foundry's slug (`system.slug`, else its slugified name) with diacritics folded
  (`feat:deja-vu`), since Pioneer slugs are ASCII ([ADR-0034](../adr/0034-entry-slugs-name-their-kind.md)). The Fly
  spell and action are `spell:fly` and `action:fly`. Two documents of one kind and name are reported, not guessed.
- **Sources.** Each envelope cites its target book with no page or AoN link, which `SourceRef` accepts
  (ADR-0005, amended): enrichment adds them, and the coverage report counts entries without them. When the import
  replaces a pack, each imported book source keeps the page and AoN link the replaced entry with the same pack and
  slug cited for that book (`carrySources`), so the hand-authored entries' sources survive their replacement.
- **Source enrichment.** Foundry has the book title but no page numbers or AoN links. They are added to the
  committed packs after the import, from a matcher over AoN's listing data and by hand. The method of obtaining
  AoN data must respect their terms; this is an open question tracked in the roadmap. Until resolved, entries ship
  with the book reference and whatever page or URL is known, and the coverage report shows the gap.
- **Trigger enrichment.** Foundry's triggers are text only. `bun run content:triggers` sets `triggerEvent` on every
  action, feat action and class feature action in the committed packs whose whole trigger matches a known wording
  ("Your turn begins.", "You cast a focus spell.") and that has none yet, so a hand correction is never
  overwritten. An action whose requirements are only `requirementsText` is skipped, since the engine can't read them;
  its event and a predicate for them are set by hand. A trigger with any other wording, or anything richer than
  words and links, is left for
  hand edit and listed by the coverage report.
- **Staff enrichment.** A staff prints its spells in a list ("**Cantrip** Ignition", "**3rd** Floating Flame,
  Fireball"). `bun run content:staves` sets `staff` on every staff in the committed packs that has none yet, so a
  hand correction is never overwritten, when every item of its one list opens with a rank and every name in it
  resolves to exactly one spell in the packs. Names are read longest-first and run together as often as comma
  separated, so a list that splits into spell names in more than one way is left alone, like a staff that names a
  spell no pack holds yet (most of the Treasure Vault staves, until the books that hold their spells are imported), a
  parenthesised note ("Elemental Absorption (water only)") or no list at all. The coverage report lists them.
- **Prerequisite enrichment.** Foundry's prerequisites are text only. `bun run content:prerequisites` sets
  `prerequisitePredicate` on every feat in the committed packs whose prerequisites all parse and that has none yet, so
  a hand correction is never overwritten. Each `;`-separated clause must hold, and is one of:
  - a rank in skills, Lores or Perception ("trained in Athletics", "master in Arcana, Nature, or Religion"),
    `{ "gte": ["skill:athletics:rank", 1] }`, untrained 0 to legendary 4;
  - an attribute minimum ("Strength +2"), `{ "gte": ["attribute:str:mod", 2] }`, as Foundry writes it;
  - a level ("8th level"), `{ "gte": ["self:level", 8] }`;
  - `holy` or `unholy`, `self:trait:holy` (ADR-0048);
  - the name of a feat, ancestry feature, ancestry, heritage, class or deity: the option its kind sets
    (`feat:shield-block`, `deity:primary:sarenrae`). Names resolve across every pack, ignoring case. A name several
    of these entries share is met by any of them, as is a name whose entries add a class in brackets: "Animal
    Companion" is Animal Companion or Animal Companion (Ranger). A kind word after a name narrows it ("leaf leshy
    heritage", "Cat Fall skill feat").

  Class features are not named. An archetype gives a muse, order or school without the class feature (Bard
  Dedication has no muse to pick yet), so `feature:warrior` would read as false for a character who meets "warrior
  muse"; such a clause stays unparsed. A class feature that is also a feat (the fighter's Shield Block) grants the
  feat, which names it.

  A list of items is `or` or `and` as it says; one that says both, or neither, does not parse. A feat with any clause
  that does not parse gets no predicate, since a partial one would read as met; the coverage report lists it. The
  `attribute` and `perception` namespaces are not in the core table yet, so until the builder sets those facts
  (#466) a predicate reading them is unknown, never false.

## Licensing

Imported content is ORC-licensed remaster material, so rules text is stored and displayed with ORC attribution.
Reserved Material (Paizo trade dress, art, Golarion names outside ORC) is not imported, or is handled under the
Community Use Policy. Foundry's own permission comes from its partnership agreement with Paizo, which does not
extend to Pioneer, so Foundry's data is never a licence for anything outside ORC. NOTICE.md is updated in
milestone 0 to reflect that prose is stored.

The public Legal page (footer link on every page, no account) states that all official content is derived from
the Foundry pf2e system, each pack imported once from the release it records and edited by Pioneer contributors
since (ADR-0031), carries the Paizo Community Use and ORC notices, and lists the
content caches (pack bundles by kind, Foundry release, content hash) for download. It is generated from pack
manifests and the book registry. See [ADR-0003](../adr/0003-content-as-data-imported-from-foundry.md) and
[ADR-0007](../adr/0007-oauth-required-public-content.md).
