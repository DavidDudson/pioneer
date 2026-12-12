import type { WritableSignal } from '@angular/core';
import { EffectCommandField, effectsOfEntries } from '@pioneer/character/domain';
import type { ActiveEffect } from '@pioneer/character/domain';
import { DieFace, NO_FORTUNE, rollWithFortune, substituteDie } from '@pioneer/rules/dice';
import type { DiceExpression, FortunedRoll, RandomSource } from '@pioneer/rules/dice';
import { requiredSubstitution, rollEffectsSpent } from '@pioneer/rules/engine';
import type { RollEffects } from '@pioneer/rules/engine';
import type { MessageDescriptor } from '@pioneer/shared/kernel';

import type { PlayStore } from '../data/play-store';
import { describeSaveError } from './sheet-field';

/** The roll that was made: the effects the character has active and the roll effects that applied to it. */
export interface SpentByRoll {
  readonly effects: ReadonlyArray<ActiveEffect> | undefined;
  readonly rollEffects: RollEffects | undefined;
}

/** Rolls the check; the required substitution that applies to it stands in for the die, and the roll is plain otherwise. */
export function rollCheck(
  expression: DiceExpression,
  random: RandomSource,
  rollEffects: RollEffects | undefined,
): FortunedRoll {
  const roll = rollWithFortune(expression, NO_FORTUNE, random);
  const used = rollEffects === undefined ? undefined : requiredSubstitution(rollEffects);

  return used === undefined ? roll : substituteDie(roll, DieFace.parse(used.value));
}

/**
 * Ends the effects a roll spends: the one behind the required substitution the roll made, when its rule ends after the
 * roll. The removals go one after another, each at the revision the last one saved. A failed save is put in
 * `failure` and never thrown, so the promise it returns never rejects.
 */
export async function endSpentEffects(
  play: Pick<PlayStore, 'send'>,
  { effects, rollEffects }: SpentByRoll,
  failure: WritableSignal<MessageDescriptor | undefined>,
): Promise<void> {
  if (effects === undefined || rollEffects === undefined) {
    return;
  }

  const ids = effectsOfEntries(effects, rollEffectsSpent(rollEffects));

  try {
    for (const id of ids) {
      // oxlint-disable-next-line no-await-in-loop -- each removal must carry the revision the one before it saved
      await play.send({ field: EffectCommandField.RemoveEffect, id });
    }
  } catch (error: unknown) {
    const cause = error instanceof Error ? error : new Error(String(error));
    failure.set(describeSaveError(cause));
  }
}
