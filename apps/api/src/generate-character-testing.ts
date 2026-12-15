import {
  ANCESTRY_SLOT,
  Character,
  CharacterId,
  CharacterName,
  CharacterPatchField,
  CLASS_SLOT,
  generateCharacter,
  itemContent,
  runeContent,
  Seed,
  slotContent,
} from '@pioneer/character/domain';
import type { CharacterLevel, Generated, RunedContent, SlotContent } from '@pioneer/character/domain';
import { contentCatalog } from '@pioneer/rules/catalog/official-packs';
import { ChoiceValue, ContentRegistry } from '@pioneer/rules/rule-elements';
import { AncestryId, ContentKind } from '@pioneer/rules/sdk';
import { derivedId, fixedClock, FixtureNamespace, UserId } from '@pioneer/shared/kernel';

/** Time to generate a character at every level. */
export const CLASS_TIMEOUT_MS = 180_000;
export const SEED_MAX = 2_147_483_647;

/** The classes of Player Core (remaster). */
export const PLAYER_CORE_CLASSES = [
  'Alchemist',
  'Barbarian',
  'Bard',
  'Champion',
  'Cleric',
  'Druid',
  'Fighter',
  'Monk',
  'Ranger',
  'Rogue',
  'Sorcerer',
  'Wizard',
] as const;

const now = fixedClock('2026-01-01T00:00:00Z').now();

/**
 * Registries already loaded in this process, by the packs asked for. Content is never changed in place, so the
 * generation specs that run in one `bun test` process load it once instead of once per file.
 */
const REGISTRIES = new Map<string, Promise<ContentRegistry>>();

async function loadRegistry(packs?: ReadonlyArray<string>): Promise<ContentRegistry> {
  const registry = new ContentRegistry();
  const wanted = contentCatalog.filter((loader) => packs === undefined || packs.includes(loader.id));
  await Promise.all(wanted.map(async (loader) => registry.load(loader)));

  return registry;
}

/** The registry of the catalog's packs, or only of those named by `packs`. */
async function registryOf(packs?: ReadonlyArray<string>): Promise<ContentRegistry> {
  const key = packs === undefined ? '*' : [...packs].toSorted().join(',');
  const loaded = REGISTRIES.get(key) ?? loadRegistry(packs);
  REGISTRIES.set(key, loaded);

  return loaded;
}

/** The content of the catalog's packs, or only of those named by `packs`. */
export async function contentOf(packs?: ReadonlyArray<string>): Promise<SlotContent> {
  return slotContent(await registryOf(packs));
}

/** The items and runes of the catalog's packs, or only of those named by `packs`. */
export async function itemsOf(packs?: ReadonlyArray<string>): Promise<RunedContent> {
  const registry = await registryOf(packs);

  return { items: itemContent(registry), runes: runeContent(registry) };
}

/** A character with nothing picked, or only `className` if given: the ancestry its creation asks for is taken out. */
export function blankIn(content: SlotContent, className?: string): Character {
  const [anyAncestry] = content.lookup.ofKind(ContentKind.Ancestry);

  const created = Character.create({
    id: CharacterId.parse(derivedId(FixtureNamespace, 'character:generated')),
    ownerId: UserId.parse(derivedId(FixtureNamespace, 'user:generated')),
    name: CharacterName.parse('Generated'),
    ancestry: AncestryId.parse(anyAncestry?.id),
    now,
  });

  const cleared = created.apply({ field: CharacterPatchField.ClearSlot, slot: ANCESTRY_SLOT }, now);
  const chosen = content.lookup.ofKind(ContentKind.Class).find((entry) => entry.name === className);

  return chosen === undefined
    ? cleared
    : cleared.apply(
        { field: CharacterPatchField.SelectSlot, slot: CLASS_SLOT, selection: ChoiceValue.parse(chosen.id) },
        now,
      );
}

/** A generator over `content`: the character it makes from `start`, for `seed`, at `level`. */
export function generatorIn(
  content: SlotContent,
): (start: Character, seed: number, level: CharacterLevel) => Generated {
  return (start, seed, level) => generateCharacter({ start, seed: Seed.parse(seed), level, content, now });
}
