# 0008. Foundry-aligned rule element semantics, typed schema

- Status: Proposed
- Date: 2026-10-08

## Context

We import from Foundry pf2e and export to it. Foundry's rule elements are battle-tested against the whole rules
corpus, but some (`ActiveEffectLike`) target raw document paths such as `system.attributes.ac.value`, which ties
content to Foundry's data model and cannot be validated or explained well.

## Decision

Our rule elements follow Foundry's names and semantics (`FlatModifier`, `GrantItem`, `ChoiceSet`, `RollOption`,
`AdjustModifier`, `DamageDice`, ...) and its predicate syntax. Path-based elements are replaced by typed
equivalents (`Change` on a selector, `Proficiency` on a statistic). Each element has a zod schema; unknown fields
are errors. Translation in both directions lives in `libs/interop/foundry`.

## Consequences

- Most imported rule elements translate one to one; path-based ones need per-path translators.
- Homebrew authors learn one vocabulary that also exports cleanly to Foundry.
- When Foundry adds or changes an element, the importer reports it and we decide whether to follow.
- Formula results are rounded down to whole numbers, where Foundry keeps fractions (ADR-0014).

## Foundry elements Pioneer lacks

The content gap audit counted the rule elements Foundry has and Pioneer has no schema for. Each has a decision:

| Foundry element         | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DexterityModifierCap`  | Same element as `DexterityCap`. The translator renames the key, and the engine takes the lowest cap of the worn armour and every element in play (also with no armour worn).                                                                                                                                                                                                                                                                     |
| `MultipleAttackPenalty` | Already in the vocabulary. The translator reads Foundry's `selector` as `selectors` and a bare `agile` option as the `item:trait:agile` roll option; the engine uses the gentlest step among the elements that reach the Strike, and the third attack is twice the second.                                                                                                                                                                       |
| `LoseHitPoints`         | Built. The engine reports what the elements in play cost and what is not recoverable; applying an effect takes the new loss as damage (temporary Hit Points are not touched), and healing leaves the unrecoverable part. Drained's own `LoseHitPoints` is dropped as covered by its maximum Hit Points modifier. Showing the unhealable amount on the sheet is a follow-up.                                                                      |
| `SpecialStatistic`      | Built for a statistic that extends a class DC (`impulse`): a check and a DC under `<slug>-attack-roll` or `<slug>-check` and `<slug>-dc`. `class-spell` (`deviant`) is the best of the character's spell attacks and DCs. `itemCasting` (`scroll-thaumaturgy`, `kinetic-activation`) names the item spells cast through it, and the sheet's item rows show its attack and DC. Statistics that extend nothing (a creature's) stay in the backlog. |
| `CraftingAbility`       | Deferred to the crafting model ([#2388 feat(play): formula book](https://github.com/DavidDudson/pioneer/issues/2388), [#2389 feat(play): crafting projects](https://github.com/DavidDudson/pioneer/issues/2389)). Its schema follows how that model stores formulas and daily prep; Foundry keeps it until then.                                                                                                                                 |
| `SpecialResource`       | Deferred with `CraftingAbility` (Versatile Vials is an alchemist crafting resource). Foundry keeps it.                                                                                                                                                                                                                                                                                                                                           |
