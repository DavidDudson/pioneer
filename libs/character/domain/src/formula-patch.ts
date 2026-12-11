import { ContentId } from '@pioneer/rules/sdk';
import * as z from 'zod';

import type { CharacterPatch, CharacterPatchField } from './character-patch';
import type { RetrainingPatch } from './retraining-patch';

/** The formula book's edits: add a formula, buy one, archive one or restore one. */
export const FormulaPatchField = {
  /** A formula written into the book, by hand or from a feat. */
  AddFormula: 'addFormula',
  /** A formula bought at its price for the item's level, paid through the coin ledger. */
  BuyFormula: 'buyFormula',
  /** A formula archived: out of the craftable list, still in the book (ADR-0062). */
  ArchiveFormula: 'archiveFormula',
  /** An archived formula brought back. */
  RestoreFormula: 'restoreFormula',
} as const;

/** What the formula edits carry, for the patch schema to list beside the others. */
export const FormulaPatchSchemas = [
  z.object({ field: z.literal(FormulaPatchField.AddFormula), item: ContentId, feat: ContentId.optional() }),
  z.object({ field: z.literal(FormulaPatchField.BuyFormula), item: ContentId }),
  z.object({ field: z.literal(FormulaPatchField.ArchiveFormula), item: ContentId }),
  z.object({ field: z.literal(FormulaPatchField.RestoreFormula), item: ContentId }),
] as const;

export type FormulaPatch = Extract<
  CharacterPatch,
  { readonly field: (typeof FormulaPatchField)[keyof typeof FormulaPatchField] }
>;

/** The edits of the Downtime tab that change the build: a retraining or the formula book. */
export type DowntimePatch = RetrainingPatch | FormulaPatch;

const FIELDS: ReadonlySet<CharacterPatchField> = new Set<CharacterPatchField>(Object.values(FormulaPatchField));

/** Whether `patch` keeps the formula book (`FormulaPatch`). */
export function isFormulaPatch(patch: CharacterPatch): patch is FormulaPatch {
  return FIELDS.has(patch.field);
}
