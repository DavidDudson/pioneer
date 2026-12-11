import type { CharacterPatch, CharacterPatchField } from './character-patch';

/** The edits that grant or revoke access to a spell. */
export type SpellAccessPatch = Extract<
  CharacterPatch,
  { readonly field: typeof CharacterPatchField.GrantSpellAccess | typeof CharacterPatchField.RevokeSpellAccess }
>;

/** The edits that put a permanent boon on the build or take it off. */
export type BoonPatch = Extract<
  CharacterPatch,
  { readonly field: typeof CharacterPatchField.AddBoon | typeof CharacterPatchField.RemoveBoon }
>;
