import type { Size, Trait } from '@pioneer/rules/sdk';
import type { ValueOf } from '@pioneer/shared/kernel';

/** Where the companion is: what the card says in words, and what it disables. */
export const CompanionCardStatus = {
  Active: 'active',
  Away: 'away',
  Dead: 'dead',
} as const;

export type CompanionCardStatus = ValueOf<typeof CompanionCardStatus>;

/** The tier the companion has reached; each has its own word. */
export const CompanionCardTier = {
  Young: 'young',
  Mature: 'mature',
  Nimble: 'nimble',
  Savage: 'savage',
  Specialized: 'specialized',
} as const;

export type CompanionCardTier = ValueOf<typeof CompanionCardTier>;

/** The ways a companion moves; each has its own word. */
export const CompanionCardMovement = {
  Land: 'land',
  Burrow: 'burrow',
  Climb: 'climb',
  Fly: 'fly',
  Swim: 'swim',
} as const;

export type CompanionCardMovement = ValueOf<typeof CompanionCardMovement>;

/** The Hit Points the card shows: what is left, the most there are, and any temporary ones. */
export interface CompanionCardHitPoints {
  readonly current: number;
  readonly max: number;
  readonly temp: number;
}

/** A skill the companion is trained in, with its modifier. */
export interface CompanionCardSkill {
  readonly name: string;
  readonly modifier: number;
}

/** One way the companion moves, in feet. */
export interface CompanionCardSpeed {
  readonly movement: CompanionCardMovement;
  readonly feet: number;
}

/** The three saves. */
export interface CompanionCardSaves {
  readonly fortitude: number;
  readonly reflex: number;
  readonly will: number;
}

/** What the card shows of a companion, as plain values the sheet derives from its master. */
export interface CompanionCardView {
  readonly name: string;
  /** What it is, as content names it: "Bear", "Horse". */
  readonly species: string;
  readonly tier: CompanionCardTier;
  readonly size: Size;
  readonly status: CompanionCardStatus;
  /** Whether a rider is on it. */
  readonly mounted?: boolean;
  readonly hitPoints: CompanionCardHitPoints;
  readonly armorClass: number;
  readonly saves: CompanionCardSaves;
  readonly perception: number;
  readonly skills: ReadonlyArray<CompanionCardSkill>;
  readonly speeds: ReadonlyArray<CompanionCardSpeed>;
  /** The senses, as content words them. */
  readonly senses: ReadonlyArray<string>;
  readonly traits: ReadonlyArray<Trait>;
}
