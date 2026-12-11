import {
  CharacterPatchField,
  formulaPrice,
  FormulaRefusal,
  formulaRefusal,
  itemContent,
} from '@pioneer/character/domain';
import type { Character, FormulaPatch } from '@pioneer/character/domain';
import type { ContentId, ContentRegistry, CopperValue } from '@pioneer/rules/sdk';
import { message, ValidationError } from '@pioneer/shared/kernel';
import type { MessageDescriptor } from '@pioneer/shared/kernel';

const REFUSALS: Readonly<Record<FormulaRefusal, MessageDescriptor>> = {
  [FormulaRefusal.Known]: message('character.validation.formulaKnown'),
  [FormulaRefusal.NotListed]: message('character.validation.formulaNotListed'),
  [FormulaRefusal.NotArchived]: message('character.validation.formulaNotArchived'),
};

/** An edit refused for `reason`, blamed on the patch's item. */
function refused(reason: MessageDescriptor): ValidationError {
  return new ValidationError([{ path: ['patch', 'item'], message: reason }]);
}

/** What a formula for `item` costs, refused when no loaded pack has the item or it is past the price table. */
export function formulaCost(registry: ContentRegistry, item: ContentId): CopperValue {
  const entry = itemContent(registry).get(item);

  if (entry === undefined) {
    throw refused(message('character.validation.formulaUnknownItem'));
  }

  const price = formulaPrice(entry.level);

  if (price === undefined) {
    throw refused(message('character.validation.formulaNotForSale'));
  }

  return price;
}

/**
 * Refuses a formula edit the character can't make: an item no loaded pack has, a formula the book has already, one it
 * lacks or has archived, one not archived, or a buy past the price table. Whether the coins cover a purchase is
 * checked with its cost (`editInputs`).
 */
export function assertFormulaAllowed(character: Character, registry: ContentRegistry, patch: FormulaPatch): void {
  const adds = patch.field === CharacterPatchField.AddFormula || patch.field === CharacterPatchField.BuyFormula;

  if (adds && itemContent(registry).get(patch.item) === undefined) {
    throw refused(message('character.validation.formulaUnknownItem'));
  }

  const refusal = formulaRefusal(character.document, patch);

  if (refusal !== undefined) {
    throw refused(REFUSALS[refusal]);
  }

  if (patch.field === CharacterPatchField.BuyFormula) {
    formulaCost(registry, patch.item);
  }
}
