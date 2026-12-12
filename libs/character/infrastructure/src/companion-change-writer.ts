import type { CompanionChange } from '@pioneer/character/application';
import type { CharacterId } from '@pioneer/character/domain';
import { and, eq, isNull } from 'drizzle-orm';
import type { BunSQLDatabase } from 'drizzle-orm/bun-sql';

import { characterCompanions } from './character-companion.table';

// oxlint-disable-next-line quality/no-unsafe-dictionary-type -- the schema-less handle every Drizzle repository here takes
type Writer = Pick<BunSQLDatabase<Record<string, unknown>>, 'insert' | 'update'>;

/**
 * Writes the companion rows an edit to the character adds and archives, inside the transaction that saves it: the
 * character's version is bumped once by that save, not again here. The one live familiar index guards the place.
 */
export async function writeCompanionChange(
  tx: Writer,
  characterId: CharacterId,
  { add, archive, at }: CompanionChange,
): Promise<void> {
  await Promise.all(
    archive.map(({ id, reason }) =>
      tx
        .update(characterCompanions)
        .set({ archivedAt: at.toString(), archiveReason: reason })
        .where(
          and(
            eq(characterCompanions.id, id),
            eq(characterCompanions.characterId, characterId),
            isNull(characterCompanions.archivedAt),
          ),
        ),
    ),
  );

  await Promise.all(
    add.map((companion) =>
      tx.insert(characterCompanions).values({
        id: companion.id,
        characterId,
        kind: companion.kind,
        name: companion.name,
        form: companion.form,
        grantedBy: companion.grantedBy,
        createdAt: companion.createdAt.toString(),
      }),
    ),
  );
}
