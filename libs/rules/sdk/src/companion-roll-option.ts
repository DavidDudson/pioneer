import { companionRollOption } from './companion-kind';
import type { CompanionKind } from './companion-kind';
import type { CompanionTier } from './companion-tier';
import { RollOption } from './roll-option';

/**
 * The target is within the reach of the character's animal companion, the moment a support benefit acts on a Strike
 * (animal-companions.md section 3). It is a fact about the moment, so it is situational: absent reads as unknown and
 * a roll that does not say leaves a benefit's line conditional.
 */
export const IN_COMPANION_REACH: RollOption = RollOption.parse('target:in-companion-reach');

/** The target is threatened by the companion: it has the companion in reach to attack it. Situational, like the reach. */
export const THREATENED_BY_COMPANION: RollOption = RollOption.parse('target:threatened-by-companion');

/** The master is mounted on the companion (a Horse's mounted bonus). Situational: it is the moment's, not the build's. */
export const COMPANION_MOUNTED: RollOption = RollOption.parse('self:companion:mounted');

/**
 * A tier the companion of `kind` has reached, as a roll option the engine sets from the master's feats and a support
 * benefit's rule element reads: `self:companion:animal-companion:tier:nimble`. Known, so a tier not reached reads false.
 */
export function companionTierRollOption(kind: CompanionKind, tier: CompanionTier): RollOption {
  return RollOption.parse(`${companionRollOption(kind)}:tier:${tier}`);
}
