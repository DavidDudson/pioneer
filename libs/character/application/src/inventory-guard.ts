import {
  CharacterPatchField,
  inventoryRefusal,
  inventoryTarget,
  isCraftingPatch,
  isFormulaPatch,
  itemContent,
  itemRefusal,
  keyItemRefusal,
  kitContent,
  kitRefusal,
  runeContent,
  runeRefusal,
  storableLimits,
} from '@pioneer/character/domain';
import type {
  Character,
  CharacterId,
  CharacterPatch,
  CraftingPatch,
  FormulaPatch,
  Inventory,
  InventoryRefusal,
  InventoryTarget,
  RuleLimits,
} from '@pioneer/character/domain';
import type { ContentRegistry, ContentSource } from '@pioneer/rules/sdk';
import { message, ValidationError } from '@pioneer/shared/kernel';

import type { CharacterCompanionRepository } from './character-companion-repository';
import { assertCraftingAllowed } from './crafting-guard';
import { assertFormulaAllowed } from './formula-guard';

/** Throws a refused inventory edit as a 422 on the patch field it blames. */
function refuse(refusal: InventoryRefusal | undefined): void {
  if (refusal !== undefined) {
    throw new ValidationError([{ path: ['patch', refusal.field], message: refusal.message }]);
  }
}

/** The first refusal content gives `target`: its kit (`kitRefusal`), its item (`itemRefusal`), then its rune. */
function contentRefusal(
  { registry, limits }: { readonly registry: ContentRegistry; readonly limits: RuleLimits },
  inventory: Inventory,
  target: InventoryTarget,
): InventoryRefusal | undefined {
  const items = itemContent(registry);

  const kit =
    target.kit === undefined
      ? undefined
      : kitRefusal({ kits: kitContent(registry), items, limits }, inventory, target.kit);

  const rune =
    target.rune === undefined
      ? undefined
      : runeRefusal({ items, runes: runeContent(registry), limits }, inventory, target.rune);

  return kit ?? itemRefusal(items, inventory, target) ?? rune;
}

/**
 * Refuses removing or selling a key item (`keyItemRefusal`), an edit to an item the character hasn't, an item past the limit, a kit no loaded pack has, holding an item
 * none has or past the limit (`kitRefusal`), holding more than two hands hold, an investment past the limit, a move
 * that would put a container inside itself, content no loaded pack has as an item, stowing in an item that holds
 * nothing, carrying an item in a way its content isn't carried, investing an item that isn't invested, and a rune the
 * rules don't allow etched, erased or moved there (`runeRefusal`), and a formula edit the book refuses
 * (`assertFormulaAllowed`). Other edits pass untouched; content is loaded only
 * for an edit that names an item, a kit or a container, carries or invests one, or changes its runes. The limits are the
 * table's, held to what the schema stores (`storableLimits`); absent means the core rules'.
 */
export async function assertInventoryAllows(
  character: Character,
  patch: CharacterPatch,
  options: InventoryGuardOptions,
): Promise<void> {
  refuse(keyItemRefusal(character.document.inventory, patch));

  if (isFormulaPatch(patch) || isCraftingPatch(patch)) {
    await assertDowntimeAllowed(character, patch, options);

    return;
  }

  const target = inventoryTarget(patch);

  if (target !== undefined) {
    await assertTargetAllowed(character, target, options);
  }
}

/** Refuses a formula or crafting edit the character can't make. */
async function assertDowntimeAllowed(
  character: Character,
  patch: FormulaPatch | CraftingPatch,
  { content, tableLimits }: InventoryGuardOptions,
): Promise<void> {
  const registry = await content.registry();

  if (isCraftingPatch(patch)) {
    assertCraftingAllowed(character, patch, { registry, limits: tableLimits });
  } else {
    assertFormulaAllowed(character, registry, patch);
  }
}

/** Where the guard reads content, and the limits the table holds the inventory to. */
interface InventoryGuardOptions {
  readonly content: ContentSource;
  readonly tableLimits?: RuleLimits;
}

/** Refuses an edit to the inventory that names `target`, loading content only when the target reads it. */
async function assertTargetAllowed(
  character: Character,
  target: InventoryTarget,
  { content, tableLimits }: InventoryGuardOptions,
): Promise<void> {
  const { inventory } = character.document;
  const limits = storableLimits(tableLimits);
  refuse(inventoryRefusal(inventory, target, limits));

  const readsContent = [target.item, target.kit, target.container, target.carry, target.invested, target.rune].some(
    (each) => each !== undefined,
  );

  if (!readsContent) {
    return;
  }

  const registry = await content.registry();
  refuse(contentRefusal({ registry, limits }, inventory, target));
}

/** Refuses giving an item to a companion the character does not have, or has archived (a 422 on `companion`). */
export async function assertCompanionLive(
  companions: CharacterCompanionRepository,
  character: CharacterId,
  patch: CharacterPatch,
): Promise<void> {
  if (patch.field !== CharacterPatchField.SetItemCompanion || patch.companion === undefined) {
    return;
  }

  const { companion } = patch;
  const held = await companions.listForCharacter(character);

  if (!held.some((each) => each.id === companion && each.archived === undefined)) {
    throw new ValidationError([
      { path: ['patch', 'companion'], message: message('character.validation.unknownCompanion') },
    ]);
  }
}
