import type { Character } from '../character';
import { CharacterPatchField } from '../character-patch';
import type { CharacterPatch } from '../character-patch';
import { formulaRefusal } from '../formula-book';
import { isFormulaPatch } from '../formula-patch';
import { retrainDaysFor } from '../retraining-fields';

/** Whether `patch` is a retraining edit the character can't take (a second project, or work on none), which the service refuses. */
export function retrainingRefused(held: Character, patch: CharacterPatch): boolean {
  const { retraining } = held.document.build;

  if (patch.field === CharacterPatchField.StartRetraining) {
    return retraining !== undefined || retrainDaysFor(patch.slot) === undefined;
  }

  return patch.field === CharacterPatchField.WorkRetraining && retraining === undefined;
}

/** Whether `patch` is a formula edit the service refuses: one the book can't take, or a purchase, whose cost the service works out. */
export function formulaRefused(held: Character, patch: CharacterPatch): boolean {
  if (!isFormulaPatch(patch)) {
    return false;
  }

  return patch.field === CharacterPatchField.BuyFormula || formulaRefusal(held.document, patch) !== undefined;
}
