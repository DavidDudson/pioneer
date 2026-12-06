import type { ValueOf } from '@pioneer/shared/kernel';

import type { CompanionTier } from './companion-tier';
import { RollOption } from './roll-option';

/**
 * The kinds of creature that follow a character as a companion (ADR-0079). The familiar and the animal companion exist so far
 * (ADR-0080); the eidolon joins them later. It lives in the SDK so a rule, a prerequisite or a spell target can name a
 * kind without importing the character context.
 */
export const CompanionKind = {
  Familiar: 'familiar',
  AnimalCompanion: 'animal-companion',
} as const;

export type CompanionKind = ValueOf<typeof CompanionKind>;

/** What the character has of a kind, as a roll option the engine sets and a prerequisite reads: `self:companion:familiar`. */
export function companionRollOption(kind: CompanionKind): RollOption {
  return RollOption.parse(`self:companion:${kind}`);
}

/**
 * The tier the companion has reached, as a roll option the engine sets from the master's feats and a rule reads:
 * `self:companion:tier:nimble`. A tier held is present and one not held is absent, so a predicate on it is never unknown.
 */
export function companionTierRollOption(tier: CompanionTier): RollOption {
  return RollOption.parse(`self:companion:tier:${tier}`);
}

/**
 * The target is within the companion's reach, or threatened by it (a Support Benefit acts only there). It depends on
 * the table, so it is situational: unknown on the static sheet and chosen at the roll.
 */
export const COMPANION_REACH = RollOption.parse('target:within-companion-reach');

/** The master is mounted on the companion (a horse's Support Benefit). Situational, chosen at the roll. */
export const COMPANION_MOUNTED = RollOption.parse('situation:companion:mounted');

/** The mount has moved at least 10 feet since the start of the turn. Situational, chosen at the roll. */
export const COMPANION_MOVED_10_FEET = RollOption.parse('situation:companion:moved-10-feet');
