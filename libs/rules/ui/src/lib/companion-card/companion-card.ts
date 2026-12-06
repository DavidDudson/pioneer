import type { LocaleFormat } from '@pioneer/frontier';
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

/** One line of the breakdown behind a number: what it comes from, in words, and what it adds. */
export interface CompanionCardLine {
  readonly name: string;
  readonly value: number;
}

/** The lines behind each number the card shows beside its Hit Points; they add up to it. */
export interface CompanionCardBreakdowns {
  readonly hitPoints: ReadonlyArray<CompanionCardLine>;
  readonly armorClass: ReadonlyArray<CompanionCardLine>;
  readonly fortitude: ReadonlyArray<CompanionCardLine>;
  readonly reflex: ReadonlyArray<CompanionCardLine>;
  readonly will: ReadonlyArray<CompanionCardLine>;
  readonly perception: ReadonlyArray<CompanionCardLine>;
}

/** A skill the companion is trained in, with its modifier and the lines behind it. */
export interface CompanionCardSkill {
  readonly name: string;
  readonly modifier: number;
  readonly lines?: ReadonlyArray<CompanionCardLine>;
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

/** A modifier with its sign, in the active locale: +9, −1. */
export function signedModifier(format: LocaleFormat, value: number): string {
  return format.number(value, { signDisplay: 'always' });
}

/** Each line worded with its signed value: "Proficiency +4". */
export function lineWords(format: LocaleFormat, lines: ReadonlyArray<CompanionCardLine> = []): ReadonlyArray<string> {
  return lines.map(({ name, value }) => `${name} ${signedModifier(format, value)}`);
}

/** An unarmed attack the card lists: its attack modifier and its damage, which the sheet words and can roll. */
export interface CompanionCardStrike {
  readonly key: string;
  readonly name: string;
  /** The attack modifier a roll adds to one d20. */
  readonly attack: number;
  /** The traits of the attack, shown as chips. */
  readonly traits?: ReadonlyArray<Trait>;
  /** The lines behind the attack modifier. */
  readonly attackLines?: ReadonlyArray<CompanionCardLine>;
  /** The lines behind the damage bonus. */
  readonly damageLines?: ReadonlyArray<CompanionCardLine>;
  /** The damage in words: "1d8+2 piercing". */
  readonly damage: string;
  /** The dice the damage roll throws, "1d8+2"; undefined when the damage is flat and there is nothing to roll. */
  readonly expression: string | undefined;
}

/** A check the player asked to roll: what it is called and the modifier one d20 takes. */
export interface CompanionCardCheck {
  readonly name: string;
  readonly modifier: number;
  /** What the modifier is made of, in words ("Proficiency +4"), for the roll to show. */
  readonly sources?: ReadonlyArray<string>;
}

/** A damage roll the player asked for: what it is called and the dice it throws. */
export interface CompanionCardDamage {
  readonly name: string;
  readonly expression: string;
  /** What the damage bonus is made of, in words, for the roll to show. */
  readonly sources?: ReadonlyArray<string>;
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
  /** The lines behind each number; absent where the caller has none. */
  readonly breakdowns?: CompanionCardBreakdowns;
  readonly armorClass: number;
  readonly saves: CompanionCardSaves;
  readonly perception: number;
  readonly skills: ReadonlyArray<CompanionCardSkill>;
  readonly strikes: ReadonlyArray<CompanionCardStrike>;
  readonly speeds: ReadonlyArray<CompanionCardSpeed>;
  /** The senses, as content words them. */
  readonly senses: ReadonlyArray<string>;
  readonly traits: ReadonlyArray<Trait>;
  /** What the master gains when it uses Support, as content words it; absent when the content does not hold it. */
  readonly support?: string | undefined;
  /** The advanced maneuver a nimble or savage companion learns, as content words it; absent when it has none. */
  readonly maneuver?: string | undefined;
  /** Its master used Support this turn, so the Support Benefit applies until the master's next turn. */
  readonly supporting?: boolean | undefined;
}
