import type { WritableSignal } from '@angular/core';
import { EffectCommandField, effectsOfEntries } from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import { rollEffectsSpent } from '@pioneer/rules/engine';
import type { RollEffects } from '@pioneer/rules/engine';
import type { MessageDescriptor } from '@pioneer/shared/kernel';

import type { PlayStore } from '../data/play-store';
import { describeSaveError } from './sheet-field';

/** The roll that was made: the character who made it and the roll effects that applied to it. */
export interface SpentByRoll {
  readonly character: Character | undefined;
  readonly rollEffects: RollEffects | undefined;
}

/**
 * Ends the effects a roll spends: the ones carrying an applied roll effect that ends after the roll. A failed save is
 * put in `failure` and never thrown, so the promise it returns never rejects.
 */
export async function endSpentEffects(
  play: Pick<PlayStore, 'send'>,
  { character, rollEffects }: SpentByRoll,
  failure: WritableSignal<MessageDescriptor | undefined>,
): Promise<void> {
  const effects = character?.document.play.effects;

  if (effects === undefined || rollEffects === undefined) {
    return;
  }

  const ids = effectsOfEntries(effects, rollEffectsSpent(rollEffects));
  const removals = ids.map(async (id) => play.send({ field: EffectCommandField.RemoveEffect, id }));

  try {
    await Promise.all(removals);
  } catch (error: unknown) {
    const cause = error instanceof Error ? error : new Error(String(error));
    failure.set(describeSaveError(cause));
  }
}
