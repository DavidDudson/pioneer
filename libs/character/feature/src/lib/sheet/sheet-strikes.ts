import { characterStrikeRules, equippedRules, heldShields, itemContent, withPlay } from '@pioneer/character/domain';
import type { Character, TurnState } from '@pioneer/character/domain';
import { deriveStrikes, ruleIdOf } from '@pioneer/rules/engine';
import type {
  ModifierInputs,
  RuleId,
  StatisticResult,
  Strike,
  StrikeRulesInput,
  WeaponInputs,
} from '@pioneer/rules/engine';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ActionCost, OriginHopKind, Selector } from '@pioneer/rules/sdk';
import type { ContentId } from '@pioneer/rules/sdk';
import { StatisticsMessage } from '@pioneer/rules/ui';
import type { NamedStrike, StrikeOffer, StrikeSituations, StrikesShield } from '@pioneer/rules/ui';

import { affordability } from './sheet-actions';
import { traitChips } from './sheet-build';
import { withoutForms } from './sheet-effects';
import { statisticInputsOf } from './sheet-inputs';
import { checkSituations, NO_CLAIMS } from './sheet-situations';
import type { SituationClaims } from './sheet-situations';
import { sheetSlotContent } from './sheet-slot-content';
import { sheetSources } from './sheet-sources';
import { sheetDerivation } from './sheet-statistics';

/** The family each weapon's Strike is derived under: `strike:<weapon slug>`. */
const STRIKE = Selector.parse('strike');

/** How a Strike is named: a held weapon by its item's name, a fist a feature gives by its message key. */
type StrikeName = Pick<NamedStrike, 'name' | 'nameKey'>;

function weaponName(weapon: WeaponInputs, nameOf: (entry: ContentId) => string | undefined): StrikeName {
  const held = weapon.origin.hops[0]?.kind === OriginHopKind.Inventory;

  if (held) {
    return { name: nameOf(weapon.origin.entry) ?? weapon.slug };
  }

  return weapon.label === undefined ? { name: weapon.slug, nameKey: StatisticsMessage.Fist } : { name: weapon.label };
}

/** The Strikes with nothing claimed, which say what they offer to claim, and with `claims` counted. */
interface ClaimedStrikes {
  readonly offers: ReadonlyArray<Strike>;
  readonly strikes: ReadonlyArray<Strike>;
}

/** The weapons to derive Strikes for and the sheet's derivation they are read against. */
interface StrikeSource {
  readonly weapons: ReadonlyArray<WeaponInputs>;
  readonly derived: ReadonlyMap<Selector, StatisticResult>;
}

function deriveWithClaims(
  { weapons, derived }: StrikeSource,
  rules: StrikeRulesInput | undefined,
  claims: SituationClaims,
): ClaimedStrikes {
  const offers = deriveStrikes(weapons, derived, rules);

  const claimed =
    claims.size === 0 || rules === undefined
      ? offers
      : deriveStrikes(weapons, derived, { ...rules, situations: claims });

  return { offers, strikes: claimed };
}

/** The rule elements a Strike offers to claim for its damage, each with the entry it comes from, and which are claimed. */
function damageSituations(
  offered: ReadonlyArray<RuleId>,
  rules: StrikeRulesInput | undefined,
  claimed: ReadonlySet<RuleId> | undefined,
): StrikeSituations {
  const sources = new Map((rules?.inputs.rules ?? []).map((rule) => [ruleIdOf(rule), rule.origin.entry]));

  return {
    offered: offered.flatMap((id): Array<StrikeOffer> => {
      const entry = sources.get(id);

      return entry === undefined ? [] : [{ id, entry }];
    }),
    claimed: claimed ?? new Set(),
  };
}

/**
 * A character's Strikes from the engine (#598, #481), in the order the engine reads its weapons: each held weapon's,
 * then those its features give, a fist or an attack of their own, from the sheet's one derivation
 * (`sheetDerivation`). Each carries its attack roll, its damage and its multiple attack penalty (`deriveStrikes`),
 * with the situations `claims` holds for its attack counted (#798) and the conditional lines it offers to claim.
 * None without a Strike definition.
 */
export function sheetStrikes(
  registry: ContentRegistry,
  character: Character,
  claims: SituationClaims = NO_CLAIMS,
): ReadonlyArray<NamedStrike> {
  const definition = registry.statisticsFor(STRIKE).at(-1)?.definition;
  const weapons = statisticInputsOf(registry, character).weapons ?? [];

  if (definition === undefined || weapons.length === 0) {
    return [];
  }

  const slots = sheetSlotContent(registry);
  const nameOf = (entry: ContentId): string | undefined => slots.lookup.entry(entry)?.name;
  const rules = characterStrikeRules(sheetSources(registry, character), character.document);

  const { offers, strikes } = deriveWithClaims(
    { weapons, derived: sheetDerivation(registry, character) },
    rules,
    claims,
  );

  const selectors = strikes.flatMap(({ attack }) => (attack?.ok === true ? [attack.selector] : []));
  const found = checkSituations(registry, character, { selectors, claims });

  return strikes.flatMap((strike, index): Array<NamedStrike> => {
    if (strike.attack === undefined) {
      return [];
    }

    const check = strike.attack.ok ? found.get(strike.attack.selector) : undefined;

    return [
      {
        ...weaponName(strike.weapon, nameOf),
        traits: traitChips(registry, strike.weapon.traits),
        strike: check === undefined ? strike : { ...strike, attack: check.statistic },
        situations: check?.situations,
        damageSituations: damageSituations(offers[index]?.conditional ?? [], rules, claims.get(strike.attack.selector)),
      },
    ];
  });
}

/**
 * The weapon Strikes a form replaces (#530): those the character has out of form that its Strikes in form
 * (`inForm`) no longer include, for the sheet to say where they went. None in no form, or in a form that keeps them.
 */
export function suppressedStrikes(
  registry: ContentRegistry,
  character: Character,
  inForm: ReadonlyArray<NamedStrike>,
): ReadonlyArray<NamedStrike> {
  const { effects } = character.document.play;
  const base = withoutForms(registry, effects);

  if (base.length === effects.length) {
    return [];
  }

  const kept = new Set(inForm.map(({ strike }) => strike.weapon.slug));
  const outOfForm = withPlay(character, { ...character.document.play, effects: [...base] });

  return sheetStrikes(registry, outOfForm).filter(({ strike }) => !kept.has(strike.weapon.slug));
}

/** The shields the character holds, by name, with their Hardness, Hit Points and Broken Threshold (`heldShields`). */
export function sheetShields(registry: ContentRegistry, character: Character): ReadonlyArray<StrikesShield> {
  const slots = sheetSlotContent(registry);
  const items = itemContent(registry);
  const rules = (): ModifierInputs => equippedRules(character.document, items, slots);

  return heldShields(character.document.inventory, items, rules).map(
    ({ entry, hardness, hitPoints, brokenThreshold, undamageable }): StrikesShield => ({
      name: slots.lookup.entry(entry)?.name ?? entry,
      hardness,
      hitPoints,
      brokenThreshold,
      undamageable: undamageable === true,
    }),
  );
}

/** The Strikes of `strikes` with what using each spends: its weapon, one action, and what `turn` leaves to pay it. */
export function usableStrikes(
  strikes: ReadonlyArray<NamedStrike>,
  turn: TurnState | undefined,
): ReadonlyArray<NamedStrike> {
  return strikes.map((named): NamedStrike => ({
    ...named,
    use: {
      id: named.strike.weapon.origin.entry,
      name: named.name,
      cost: ActionCost.One,
      attack: true,
      ...affordability(turn, ActionCost.One, undefined),
    },
  }));
}
