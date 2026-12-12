import { CharacterPortraitRepository } from '@pioneer/character/application';
import type { StoredPortrait } from '@pioneer/character/application';
import type { CharacterId } from '@pioneer/character/domain';
import { Temporal } from '@pioneer/shared/kernel';
import { eq } from 'drizzle-orm';
import type { BunSQLDatabase } from 'drizzle-orm/bun-sql';

import { characterPortraits } from './character.table';

export class DrizzleCharacterPortraitRepository extends CharacterPortraitRepository {
  readonly #db: BunSQLDatabase;

  public constructor(db: BunSQLDatabase) {
    super();
    this.#db = db;
  }

  public override async read(id: CharacterId): Promise<StoredPortrait | undefined> {
    const [row] = await this.#db
      .select()
      .from(characterPortraits)
      .where(eq(characterPortraits.characterId, id))
      .limit(1);

    return row === undefined
      ? undefined
      : { full: row.full, thumb: row.thumb, updatedAt: Temporal.Instant.from(row.updatedAt) };
  }

  /** One upsert on the unique character, so two uploads at once cannot both insert. */
  public override async save(id: CharacterId, { full, thumb, updatedAt }: StoredPortrait): Promise<void> {
    const stamp = updatedAt.toString();
    await this.#db
      .insert(characterPortraits)
      .values({ characterId: id, full, thumb, updatedAt: stamp })
      .onConflictDoUpdate({ target: characterPortraits.characterId, set: { full, thumb, updatedAt: stamp } });
  }

  public override async remove(id: CharacterId): Promise<void> {
    await this.#db.delete(characterPortraits).where(eq(characterPortraits.characterId, id));
  }
}
