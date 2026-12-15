import {
  Character,
  CharacterCommand,
  CharacterId,
  CharacterLevel,
  CharacterName,
  CharacterPatchField,
  CLASS_SLOT,
  CompanionId,
  CompanionName,
} from '@pioneer/character/domain';
import { DrizzleCharacterCompanionRepository, DrizzleCharacterRepository } from '@pioneer/character/infrastructure';
import { DevUser } from '@pioneer/identity/dev-users';
import { ChoiceValue } from '@pioneer/rules/rule-elements';
import { AncestryId, CompanionKind, ContentId, contentId, EntrySlug, PackId, SlotKey } from '@pioneer/rules/sdk';
import type { Clock } from '@pioneer/shared/kernel';
import type { BunSQLDatabase } from 'drizzle-orm/bun-sql';

const PLAYER_CORE = PackId.parse('player-core');

function coreId(slug: string): string {
  return contentId(PLAYER_CORE, EntrySlug.parse(slug));
}

/** A druid of the Animal order with a wolf, so the sheet's Encounter tab has a companion to show. Fixed ids so a reseed finds it. */
const DRUID_LEVEL = CharacterLevel.parse(4);

const COMPANION_CHARACTER = {
  id: CharacterId.parse('00000000-0000-4000-8000-00000000cc01'),
  name: CharacterName.parse('Wren Thornwood'),
  level: DRUID_LEVEL,
  ancestry: AncestryId.parse(coreId('ancestry:human')),
  companion: {
    id: CompanionId.parse('00000000-0000-4000-8000-00000000cc02'),
    name: CompanionName.parse('Ash'),
  },
} as const;

/**
 * The picks that give the druid its companion, by slot: the Druidic Order slot takes the Animal order, which grants the
 * Animal Companion feat, whose own slot takes the species; and a druid feat slot takes Mature Animal Companion. The keys
 * are derived from the content ids, so the db test fails if a content change moves one.
 */
const COMPANION_SPECIES_SLOT = SlotKey.parse('1e5127e6-1837-5f6f-b0bf-cdb3a48aea89:0');

const PICKS: ReadonlyArray<readonly [string, string]> = [
  [CLASS_SLOT, coreId('class:druid')],
  ['f98a9262-64ba-5e83-ae64-31037cb69d04:0', coreId('class-feature:animal-order')],
  [COMPANION_SPECIES_SLOT, coreId('companion-species:wolf')],
  ['9e2414d5-e139-51a6-8dc5-d3cabc9864cf:31', coreId('feat:mature-animal-companion-druid')],
];

/**
 * Gives the Player One dev user a level 4 druid with an animal companion, a mature wolf. Idempotent: a character that
 * exists is left as it is, so a reseed keeps whatever was changed through the app. Only the dev seed calls it.
 */
export async function seedCompanionCharacter(db: BunSQLDatabase, clock: Clock): Promise<void> {
  const characters = new DrizzleCharacterRepository(db);

  const existing = await characters.findById(COMPANION_CHARACTER.id);

  if (existing !== undefined) {
    return;
  }

  const actor = DevUser.PlayerOne.id;
  const now = clock.now();
  const created = Character.create({ ...COMPANION_CHARACTER, ownerId: actor, now });
  let build = created;

  for (const [slot, selection] of PICKS) {
    build = build.apply(
      { field: CharacterPatchField.SelectSlot, slot: SlotKey.parse(slot), selection: ChoiceValue.parse(selection) },
      now,
    );
  }

  const inserted = await characters.insert(build, { actor, command: CharacterCommand.CreateCharacter });

  await new DrizzleCharacterCompanionRepository(db).add(
    { actor, characterId: inserted.id, expectedVersion: inserted.version, at: now },
    {
      ...COMPANION_CHARACTER.companion,
      kind: CompanionKind.AnimalCompanion,
      form: { species: ContentId.parse(coreId('companion-species:wolf')) },
      grantedBy: COMPANION_SPECIES_SLOT,
      createdAt: now,
      archived: undefined,
    },
  );
}
