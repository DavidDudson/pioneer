import { CharacterPatchField } from '@pioneer/character/domain';
import type { Character, CharacterPatch } from '@pioneer/character/domain';
import type { ContentRegistry } from '@pioneer/rules/sdk';

import { assertBoonAllowed } from './boon-guard';
import { assertSpellNeedsAccess } from './spell-access-guard';

/** Whether `patch` adds to what the build lists from the content (spell access, a boon), which the content must have. */
export function addsFromContent(patch: CharacterPatch): boolean {
  return patch.field === CharacterPatchField.GrantSpellAccess || patch.field === CharacterPatchField.AddBoon;
}

/** Refuses a grant of spell access or a boon the content does not allow; any other edit passes. */
export function assertGrantAllowed(registry: ContentRegistry, character: Character, patch: CharacterPatch): void {
  if (patch.field === CharacterPatchField.GrantSpellAccess) {
    assertSpellNeedsAccess(registry, character, patch.spell);
  }

  assertBoonAllowed(registry, character, patch);
}
