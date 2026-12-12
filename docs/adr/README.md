# Architecture decision records

One file per decision that had a real alternative. Status is Proposed until the architecture PR merges, then
Accepted. To change a decision, add a new ADR that supersedes the old one; do not rewrite history.

| ADR                                                                              | Decision                                                                                      |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [0001](0001-pure-shared-rules-engine.md)                                         | One pure rules engine, run in browser and server                                              |
| [0002](0002-three-valued-predicates.md)                                          | Three-valued predicates for conditional modifiers                                             |
| [0003](0003-content-as-data-imported-from-foundry.md)                            | Content as data in Postgres, imported from Foundry pf2e                                       |
| [0004](0004-store-inputs-not-derived-values.md)                                  | Characters store inputs; overrides are effects                                                |
| [0005](0005-mandatory-source-references.md)                                      | Every content entry has a source reference                                                    |
| [0006](0006-campaign-event-log-and-live-sync.md)                                 | Campaign event log with WebSocket and LISTEN/NOTIFY                                           |
| [0007](0007-oauth-required-public-content.md)                                    | OAuth required for saving; Paizo content public via legal page                                |
| [0008](0008-rule-element-vocabulary.md)                                          | Foundry-aligned rule element semantics, typed schema                                          |
| [0009](0009-i18n-and-lazy-loading.md)                                            | i18n: runtime locales, lazy messages and content text                                         |
| [0010](0010-oauth-with-arctic-and-own-sessions.md)                               | OAuth through Arctic; sessions owned by Pioneer                                               |
| [0011](0011-api-binary-and-migrations.md)                                        | One compiled API binary; migrations ship beside it                                            |
| [0012](0012-container-image.md)                                                  | Distroless container image that checks its own health                                         |
| [0013](0013-account-only-display-preferences.md)                                 | Display preferences belong to accounts; signed out is defaults                                |
| [0014](0014-formula-results-round-down.md)                                       | Formula results are whole numbers, rounded down                                               |
| [0015](0015-production-host.md)                                                  | Production on AWS Lambda and Neon free tiers, in Sydney                                       |
| [0016](0016-formula-reference-vocabulary.md)                                     | Formula references use Pioneer's paths, translated from Foundry                               |
| [0017](0017-live-sync-over-server-sent-events.md)                                | Live sync over Server-Sent Events, fanned out per stream                                      |
| [0018](0018-foundry-is-the-live-play-surface.md)                                 | Foundry is the live play surface; Pioneer syncs to it                                         |
| [0019](0019-rich-text-ast-rendered-in-rules-ui.md)                               | Rich text is a document AST, rendered by `rules/ui`                                           |
| [0020](0020-local-dev-sign-in.md)                                                | Local dev sign-in, kept out of production builds                                              |
| [0021](0021-structured-spell-casting-fields.md)                                  | Spell casting fields are structured, parsed from Foundry text                                 |
| [0022](0022-foundry-module-and-sync-model.md)                                    | Foundry module: link tokens, polling and field ownership                                      |
| [0023](0023-equipment-kinds-diverge-from-foundry-items.md)                       | Equipment kinds diverge from Foundry's item types where the rules do                          |
| [0024](0024-book-titles-are-message-keys.md)                                     | Book titles are message keys; the registry holds published books                              |
| [0025](0025-feat-and-action-facet-fields.md)                                     | Feats and actions store the skills, archetype and variable cost their facets read             |
| [0026](0026-proficiency-bonus-table-is-content.md)                               | The proficiency bonus table is content, replaced by a rule element                            |
| [0027](0027-equipment-facet-units.md)                                            | Equipment facets compare printed price in copper and Bulk in tenths                           |
| [0028](0028-frontier-and-pioneer-components.md)                                  | Frontier knows no schemas; rules-aware UI is presentational or container                      |
| [0029](0029-official-content-seeded-by-migrate.md)                               | Official content is seeded by `migrate`, one hash-checked transaction per pack                |
| [0030](0030-statistics-derived-per-source.md)                                    | Statistics derived per weapon and spellcasting entry                                          |
| [0031](0031-official-packs-imported-once-from-foundry.md)                        | Official packs are imported once from Foundry, then owned in the repo                         |
| [0032](0032-root-slots-in-grants-engine.md)                                      | A character's own slots are root slots in the grants engine                                   |
| [0033](0033-foundry-vocabularies-imported-into-core-rules.md)                    | Foundry vocabularies are imported into core-rules                                             |
| [0034](0034-entry-slugs-name-their-kind.md)                                      | Entry slugs name their kind (`ancestry:dwarf`)                                                |
| [0035](0035-character-reads-carry-slot-status.md)                                | A character read carries its slots' statuses, worked out by the server                        |
| [0036](0036-class-names-its-subclass-by-tag.md)                                  | A class names its subclass by the tag its options carry                                       |
| [0037](0037-item-carry-stored-on-inventory-items.md)                             | How an item is carried is stored on the inventory item                                        |
| [0038](0038-skill-slots-come-from-class-data.md)                                 | Skill slots come from class data, opened by the character domain                              |
| [0039](0039-derived-conditions-are-grant-roots.md)                               | Conditions the character's inputs bring are grant roots, not play state                       |
| [0040](0040-spellcasting-entries-are-rule-elements.md)                           | Spellcasting entries are rule elements                                                        |
| [0041](0041-spell-slots-are-rule-elements.md)                                    | Spell slots are rule elements                                                                 |
| [0042](0042-etched-runes-stored-over-content.md)                                 | Etched runes are stored on the inventory item, over the content's                             |
| [0043](0043-languages-are-a-rule-element-and-domain-slots.md)                    | Languages are a rule element, their slots opened by the character domain                      |
| [0044](0044-prepared-spells-are-choice-slots.md)                                 | Prepared spells are choice slots; spell access is in the build                                |
| [0045](0045-pool-spells-are-rule-elements.md)                                    | The spells a pool of slots takes are a rule element                                           |
| [0046](0046-deity-is-an-optional-root-slot.md)                                   | A deity is an optional root slot, and the sheet reads it from the server                      |
| [0047](0047-signature-spells-are-rule-elements.md)                               | Signature spells are a rule element                                                           |
| [0048](0048-a-clerics-deity-grants-through-rule-elements.md)                     | A cleric's deity grants through rule elements                                                 |
| [0049](0049-spell-durations-the-text-gives-vary.md)                              | A spell's duration may be left to its text, as `varies`                                       |
| [0050](0050-focus-spells-are-rule-elements.md)                                   | Focus spells are a rule element, and the focus pool follows from them                         |
| [0051](0051-spell-damage-reads-its-spellcasting-entry.md)                        | A spell's damage may read the spellcasting entry that casts it                                |
| [0052](0052-character-scoped-display-preferences.md)                             | Display preferences scoped to a character live beside it, per user                            |
| [0053](0053-proficiency-selector-follows-a-choice.md)                            | A `Proficiency` selector can follow a `ChoiceSet` pick                                        |
| [0054](0054-pickers-are-tables.md)                                               | Pickers are tables that open inline, searched, sorted and paged by the caller                 |
| [0055](0055-campaign-packs-and-the-enablement-port.md)                           | Campaigns enable packs through `campaign_packs`; homebrew asks through a port                 |
| [0056](0056-pioneer-character-file-format.md)                                    | A character file names content by pack and slug, versioned apart from the document            |
| [0057](0057-pack-dependencies-and-the-visibility-ceiling.md)                     | A pack is no more visible than the packs it extends                                           |
| [0058](0058-enabling-a-pack-enables-the-packs-it-extends.md)                     | Enabling a pack in a campaign enables the packs it extends                                    |
| [0059](0059-pioneer-files-embed-the-homebrew-they-use.md)                        | A Pioneer file embeds the homebrew it uses and never overwrites on import                     |
| [0060](0060-a-character-uses-its-own-packs-until-a-campaign-decides.md)          | A character uses its own packs until a campaign decides                                       |
| [0061](0061-variant-rules-are-enabled-per-campaign-and-character.md)             | Variant rules are enabled per campaign and per character, and read against the packs in force |
| [0062](0062-repertoire-spells-are-a-rule-element.md)                             | Repertoire spells are a rule element: a bloodline or mystery fills the first slot of a rank   |
| [0063](0063-repertoire-count-is-a-rule-element.md)                               | Repertoire count is a rule element: a 10th-rank repertoire is not sized by its slots          |
| [0064](0064-rule-limits-are-table-data.md)                                       | Rule limits are table data: an input to every check, with violations derived on read          |
| [0065](0065-docked-drawer-and-transient-descriptions.md)                         | A docked drawer for secondary content; popovers allowed for transient description             |
| [0066](0066-bug-reports-carry-a-snapshot-and-maintainers-triage-them.md)         | Bug reports carry a snapshot, and maintainers triage them                                     |
| [0067](0067-innate-spells-are-a-rule-element.md)                                 | Innate spells are a rule element                                                              |
| [0068](0068-table-view-query-keys.md)                                            | A table view's query keys are single letters                                                  |
| [0069](0069-the-app-provides-the-sheets-side-panel.md)                           | The app provides the sheet's side panel and loads its messages                                |
| [0070](0070-aon-pages-and-urls-come-from-mapping-files.md)                       | AoN pages and URLs come from mapping files, not from AoN's servers                            |
| [0071](0071-aon-sources-pages-are-fetched-politely.md)                           | AoN Sources pages are fetched politely and cached as name-to-URL tables                       |
| [0072](0072-treasure-by-level-is-table-data.md)                                  | Treasure by level is table data: the budget a generated character's gear is bought with       |
| [0073](0073-aon-page-numbers-come-from-aons-search-index.md)                     | AoN page numbers come from AoN's search index, fetched politely                               |
| [0074](0074-dice-roll-overlay-and-result-toast.md)                               | A full-screen dice overlay and a result toast are allowed for rolls                           |
| [0075](0075-a-choice-set-can-pick-an-owned-item.md)                              | A ChoiceSet can pick an owned item, and rules reach the pick by `picked:<flag>`               |
| [0076](0076-the-party-inventory-is-one-flat-container-that-adds-no-bulk.md)      | The Party Inventory is one flat container that adds no Bulk                                   |
| [0077](0077-replaced-legacy-entries-come-from-a-pre-remaster-foundry-pin.md)     | Replaced legacy entries come from a pre-remaster Foundry pin                                  |
| [0078](0078-a-rune-that-raises-potency-takes-no-property-slot.md)                | A rune that raises potency takes no property rune slot                                        |
| [0079](0079-a-familiar-is-a-companion-row-with-derived-statistics.md)            | A familiar is a companion row whose statistics are derived                                    |
| [0080](0080-an-animal-companion-is-a-companion-row-with-a-species.md)            | An animal companion is a companion row whose form names its species                           |
| [0081](0081-small-shared-helpers-live-in-shared-utils.md)                        | Small shared helpers live in `shared/utils`                                                   |
| [0082](0082-the-coin-ledger-is-stored-beside-the-coins-it-explains.md)           | The coin ledger is stored beside the coins it explains                                        |
| [0083](0083-frontier-primitive-tokens-are-dtcg-generated-by-terrazzo.md)         | Frontier primitive tokens are DTCG, generated to CSS by Terrazzo                              |
| [0084](0084-first-ui-languages-and-translation-workflow.md)                      | German and French first; translators submit pull requests against catalog files               |
| [0085](0085-frontier-has-display-ui-and-text-font-roles.md)                      | Frontier has display, UI and text font roles                                                  |
| [0086](0086-frontier-colour-scales-are-12-steps-with-both-modes-in-one-token.md) | Frontier colour scales are 12 steps with both modes in one token                              |
| [0087](0087-hand-edited-rules-text-comes-from-foundry-first.md)                  | Hand-edited rules text comes from Foundry first, then Archives of Nethys                      |
| [0088](0088-frontier-fixed-hue-colours-come-from-one-hue-list.md)                | Frontier's fixed-hue colours come from one hue list                                           |
| [0089](0089-frontier-depth-is-surface-and-line-and-frames-are-sharp.md)          | Frontier's depth is surface and line, and its frames are sharp                                |
| [0090](0090-frontier-contrast-gate-checks-wcag-2-and-apca.md)                    | Frontier's contrast gate checks WCAG 2 and APCA                                               |
| [0091](0091-route-changes-use-view-transitions-on-the-page-body.md)              | Route changes use view transitions on the page body                                           |
| [0092](0092-apparitions-are-class-features-picked-into-choice-slots.md)          | Apparitions are class features an Animist picks into choice slots                             |
| [0093](0093-table-pickers-open-in-a-modal.md)                                    | A picker of a table opens in a modal, a single column stays inline                            |
| [0094](0094-predicates-are-stored-as-node-tables.md)                             | Predicates are stored as node tables and read as trees                                        |

Template:

```markdown
# NNNN. Title

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context

## Decision

## Consequences
```
