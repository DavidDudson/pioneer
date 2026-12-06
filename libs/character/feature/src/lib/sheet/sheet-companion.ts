import { companionPlay, CompanionStatus } from '@pioneer/character/domain';
import type { Companion, CompanionsPlay } from '@pioneer/character/domain';
import type { CompanionStatistics } from '@pioneer/rules/engine';
import { CompanionKind, CompanionMovement, CompanionSkill, CompanionTier, Trait } from '@pioneer/rules/sdk';
import { CompanionCardMovement, CompanionCardStatus, CompanionCardTier } from '@pioneer/rules/ui';
import type { CompanionCardSkill, CompanionCardSpeed, CompanionCardStrike, CompanionCardView } from '@pioneer/rules/ui';
import { capitalise } from '@pioneer/shared/utils';

import { DAMAGE_KEYS, SKILL_KEYS, STRIKE_KEYS } from './sheet-companion-facts';
import type { Translate } from './sheet-companion-facts';
import { cardLines } from './sheet-companion-lines';

/** An animal companion: the companion kind whose form holds a species. */
export type AnimalCompanion = Extract<Companion, { readonly kind: typeof CompanionKind.AnimalCompanion }>;

/** The animal companions the character has that are not archived, in the order they were added. */
export function liveAnimalCompanions(companions: ReadonlyArray<Companion>): ReadonlyArray<AnimalCompanion> {
  return companions.filter(
    (companion): companion is AnimalCompanion =>
      companion.kind === CompanionKind.AnimalCompanion && companion.archived === undefined,
  );
}

/** Animal companions are minions of the animal trait (Player Core p. 206). */
const ANIMAL_TRAITS: ReadonlyArray<Trait> = [Trait.parse('animal'), Trait.parse('minion')];

const STATUSES: Readonly<Record<CompanionStatus, CompanionCardStatus>> = {
  [CompanionStatus.Active]: CompanionCardStatus.Active,
  [CompanionStatus.Absent]: CompanionCardStatus.Away,
  [CompanionStatus.Absorbed]: CompanionCardStatus.Away,
  [CompanionStatus.Dead]: CompanionCardStatus.Dead,
};

/** The tiers from the highest down, each with the word the card shows. */
const TIERS: ReadonlyArray<readonly [CompanionTier, CompanionCardTier]> = [
  [CompanionTier.Specialized, CompanionCardTier.Specialized],
  [CompanionTier.Savage, CompanionCardTier.Savage],
  [CompanionTier.Nimble, CompanionCardTier.Nimble],
  [CompanionTier.Mature, CompanionCardTier.Mature],
];

/** The highest tier the companion has reached; young when it has reached none. */
export function highestTier(tiers: ReadonlySet<CompanionTier>): CompanionCardTier {
  return TIERS.find(([held]) => tiers.has(held))?.[1] ?? CompanionCardTier.Young;
}

/** The other Speeds in the order the card lists them. */
const MOVEMENTS: ReadonlyArray<readonly [CompanionMovement, CompanionCardMovement]> = [
  [CompanionMovement.Burrow, CompanionCardMovement.Burrow],
  [CompanionMovement.Climb, CompanionCardMovement.Climb],
  [CompanionMovement.Fly, CompanionCardMovement.Fly],
  [CompanionMovement.Swim, CompanionCardMovement.Swim],
];

function speedsOf(statistics: CompanionStatistics): ReadonlyArray<CompanionCardSpeed> {
  const others = MOVEMENTS.flatMap(([movement, shown]): ReadonlyArray<CompanionCardSpeed> => {
    const feet = statistics.movement[movement];

    return feet === undefined ? [] : [{ movement: shown, feet }];
  });

  return [{ movement: CompanionCardMovement.Land, feet: statistics.speed }, ...others];
}

function skillsOf(statistics: CompanionStatistics, translate: Translate): ReadonlyArray<CompanionCardSkill> {
  return Object.values(CompanionSkill).flatMap((skill): ReadonlyArray<CompanionCardSkill> => {
    const held = statistics.skills[skill];

    return held === undefined
      ? []
      : [{ name: translate(SKILL_KEYS[skill]), modifier: held.total, lines: cardLines(held, translate) }];
  });
}

/** A damage bonus as it follows the dice: "+2", "-1", or nothing for none. */
function bonusText(bonus: number): string {
  if (bonus === 0) {
    return '';
  }

  return bonus < 0 ? `${bonus}` : `+${bonus}`;
}

/** The attack's name from the message bundle; a slug it has no key for ("tail-slap" in homebrew) reads "Tail slap". */
function strikeName(slug: string, translate: Translate): string {
  const key = STRIKE_KEYS.get(slug);

  return key === undefined ? capitalise(slug.replaceAll('-', ' ')) : translate(key);
}

/** The unarmed attacks with their modifiers and the damage each rolls; flat damage has no dice to roll. */
function strikesOf(statistics: CompanionStatistics, translate: Translate): ReadonlyArray<CompanionCardStrike> {
  return statistics.strikes.map((strike): CompanionCardStrike => {
    const bonus = strike.damage.total;
    const expression = strike.die === undefined ? undefined : `${strike.dice}${strike.die}${bonusText(bonus)}`;
    const typeKey = DAMAGE_KEYS[strike.damageType];
    const type = typeKey === undefined ? '' : ` ${translate(typeKey)}`;

    return {
      key: strike.slug,
      name: strikeName(strike.slug, translate),
      traits: strike.traits,
      attack: strike.attack.total,
      attackLines: cardLines(strike.attack, translate),
      damageLines: cardLines(strike.damage, translate),
      damage: `${expression ?? strike.dice + bonus}${type}`,
      expression,
    };
  });
}

/** What a companion card is built from: the companion, its species name, its derived statistics, its tiers and play state. */
export interface CompanionCardSource {
  readonly companion: Companion;
  /** The species the content names. */
  readonly species: string;
  readonly statistics: CompanionStatistics;
  readonly tiers: ReadonlySet<CompanionTier>;
  readonly play: CompanionsPlay;
  readonly translate: Translate;
}

/**
 * What the card shows of an animal companion: the engine's statistics for its master and species, its status and
 * damage in play, and its name (ADR-0004, ADR-0080).
 */
export function companionCardView({
  companion,
  species,
  statistics,
  tiers,
  play,
  translate,
}: CompanionCardSource): CompanionCardView {
  const entry = companionPlay(play, companion.id);
  const max = statistics.hitPoints.total;

  return {
    name: companion.name,
    species,
    tier: highestTier(tiers),
    size: statistics.size,
    status: STATUSES[entry.status],
    hitPoints: { current: Math.max(0, max - entry.damage), max, temp: entry.temp },
    breakdowns: {
      hitPoints: cardLines(statistics.hitPoints, translate),
      armorClass: cardLines(statistics.armorClass, translate),
      fortitude: cardLines(statistics.fortitude, translate),
      reflex: cardLines(statistics.reflex, translate),
      will: cardLines(statistics.will, translate),
      perception: cardLines(statistics.perception, translate),
    },
    armorClass: statistics.armorClass.total,
    saves: { fortitude: statistics.fortitude.total, reflex: statistics.reflex.total, will: statistics.will.total },
    perception: statistics.perception.total,
    skills: skillsOf(statistics, translate),
    strikes: strikesOf(statistics, translate),
    speeds: speedsOf(statistics),
    senses: statistics.senses,
    traits: ANIMAL_TRAITS,
    support: statistics.support,
    maneuver: statistics.maneuver,
    supporting: entry.supported,
  };
}
