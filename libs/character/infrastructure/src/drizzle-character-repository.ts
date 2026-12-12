import { CharacterRepository } from '@pioneer/character/application';
import type { CharacterAudit, CharacterEdit, PlayWrite } from '@pioneer/character/application';
import { CHARACTER_PAGE_SIZE, CharacterCount, PlayStateId } from '@pioneer/character/domain';
import type {
  Character,
  CharacterFacetQuery,
  CharacterId,
  CharacterListQuery,
  CharacterPage,
  CharacterPageQuery,
  CharacterPlay,
  CharacterSort,
} from '@pioneer/character/domain';
import { FIRST_VERSION, newId, nextVersion, otherConditions, SortDirection } from '@pioneer/shared/kernel';
import type { FacetPage, Temporal, UserId, Version } from '@pioneer/shared/kernel';
import {
  applyFilters,
  archiveRows,
  facetCounts,
  RequestMemo,
  restoreRows,
  stampAudit,
  updateVersioned,
} from '@pioneer/shared/server';
import type { FilterColumn } from '@pioneer/shared/server';
import { and, asc, count, desc, eq, inArray, isNotNull, isNull } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import type { BunSQLDatabase } from 'drizzle-orm/bun-sql';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

import { CHARACTER_FILTER_COLUMNS } from './character-filter-columns';
import { toCharacter, toPlay, toRow } from './character-row';
import { characterPlay, characters } from './character.table';
import { writeCompanionChange } from './companion-change-writer';

/**
 * Exhaustive: adding a CharacterSort option without a column (and an index,
 * see character.table.ts) does not compile / fails the plan guard.
 */
const SORT_COLUMNS = {
  'created-at': characters.createdAt,
  name: characters.name,
  level: characters.level,
  'updated-at': characters.updatedAt,
} as const satisfies Record<CharacterSort, AnyPgColumn>;

const FILTER_COLUMNS = new Map<string, FilterColumn>(Object.entries(CHARACTER_FILTER_COLUMNS));

export class DrizzleCharacterRepository extends CharacterRepository {
  readonly #db: BunSQLDatabase;
  readonly #found = new RequestMemo<CharacterId, Character | undefined>();

  public constructor(db: BunSQLDatabase) {
    super();
    this.#db = db;
  }

  public override async listForOwner(ownerId: UserId, query: CharacterListQuery): Promise<ReadonlyArray<Character>> {
    return this.#listFor(and(eq(characters.ownerId, ownerId), isNull(characters.archivedAt)), query);
  }

  public override async pageForOwner(ownerId: UserId, query: CharacterPageQuery): Promise<CharacterPage> {
    const where = and(
      eq(characters.ownerId, ownerId),
      isNull(characters.archivedAt),
      applyFilters(query.filters, CHARACTER_FILTER_COLUMNS),
    );

    const order = query.direction === SortDirection.Asc ? asc : desc;

    const [rows, [counted]] = await Promise.all([
      this.#db
        .select({ character: characters, play: characterPlay.state })
        .from(characters)
        .leftJoin(characterPlay, eq(characterPlay.characterId, characters.id))
        .where(where)
        .orderBy(order(SORT_COLUMNS[query.sort]), order(characters.id))
        .limit(CHARACTER_PAGE_SIZE)
        .offset((query.page - 1) * CHARACTER_PAGE_SIZE),
      this.#db.select({ total: count() }).from(characters).where(where),
    ]);

    return {
      items: rows.map((row) => toCharacter(row)),
      total: CharacterCount.parse(counted?.total ?? 0),
      page: query.page,
      pageSize: CHARACTER_PAGE_SIZE,
    };
  }

  public override async facetsForOwner(ownerId: UserId, query: CharacterFacetQuery): Promise<FacetPage> {
    const target = FILTER_COLUMNS.get(query.property);

    if (target === undefined) {
      throw new Error(`The character list has no property ${query.property}`);
    }

    const others = otherConditions(query.filters, query.property);

    const where = and(
      eq(characters.ownerId, ownerId),
      isNull(characters.archivedAt),
      applyFilters(others, CHARACTER_FILTER_COLUMNS),
    );

    return facetCounts(this.#db, { table: characters, column: target.column, where }, query);
  }

  public override async listArchivedForOwner(
    ownerId: UserId,
    query: CharacterListQuery,
  ): Promise<ReadonlyArray<Character>> {
    return this.#listFor(and(eq(characters.ownerId, ownerId), isNotNull(characters.archivedAt)), query);
  }

  async #listFor(where: SQL | undefined, query: CharacterListQuery): Promise<ReadonlyArray<Character>> {
    const order = query.direction === SortDirection.Asc ? asc : desc;

    const rows = await this.#db
      .select({ character: characters, play: characterPlay.state })
      .from(characters)
      .leftJoin(characterPlay, eq(characterPlay.characterId, characters.id))
      .where(where)
      .orderBy(order(SORT_COLUMNS[query.sort]), order(characters.id));

    return rows.map((row) => toCharacter(row));
  }

  public override async findById(id: CharacterId): Promise<Character | undefined> {
    return this.#found.of(id, async () => this.#findOne(and(eq(characters.id, id), isNull(characters.archivedAt))));
  }

  public override async findOwner(id: CharacterId): Promise<UserId | undefined> {
    const [row] = await this.#db
      .select({ ownerId: characters.ownerId })
      .from(characters)
      .where(and(eq(characters.id, id), isNull(characters.archivedAt)));

    return row?.ownerId;
  }

  public override async findByIds(ids: ReadonlyArray<CharacterId>): Promise<ReadonlyArray<Character>> {
    if (ids.length === 0) {
      return [];
    }

    const rows = await this.#db
      .select({ character: characters, play: characterPlay.state })
      .from(characters)
      .leftJoin(characterPlay, eq(characterPlay.characterId, characters.id))
      .where(and(inArray(characters.id, [...ids]), isNull(characters.archivedAt)));

    return rows.map((row) => toCharacter(row));
  }

  public override async findArchivedById(id: CharacterId): Promise<Character | undefined> {
    return this.#findOne(and(eq(characters.id, id), isNotNull(characters.archivedAt)));
  }

  async #findOne(where: SQL | undefined): Promise<Character | undefined> {
    const [row] = await this.#db
      .select({ character: characters, play: characterPlay.state })
      .from(characters)
      .leftJoin(characterPlay, eq(characterPlay.characterId, characters.id))
      .where(where)
      .limit(1);

    return row === undefined ? undefined : toCharacter(row);
  }

  public override async archive(id: CharacterId, now: Temporal.Instant, audit: CharacterAudit): Promise<void> {
    await this.#db.transaction(async (tx) => {
      await stampAudit(tx, audit);
      await archiveRows(tx, characters, { where: eq(characters.id, id), now });
    });
  }

  public override async restore(id: CharacterId, audit: CharacterAudit): Promise<void> {
    await this.#db.transaction(async (tx) => {
      await stampAudit(tx, audit);
      await restoreRows(tx, characters, { where: eq(characters.id, id) });
    });
  }

  public override async insert(character: Character, audit: CharacterAudit): Promise<Character> {
    const stamp = character.createdAt.toString();

    const [row] = await this.#db.transaction(async (tx) => {
      await stampAudit(tx, audit);
      const inserted = await tx.insert(characters).values(toRow(character)).returning();
      await tx.insert(characterPlay).values({
        id: PlayStateId.parse(newId()),
        characterId: character.id,
        playRevision: FIRST_VERSION,
        state: character.document.play,
        createdAt: stamp,
        updatedAt: stamp,
      });

      return inserted;
    });

    if (row === undefined) {
      throw new Error(`Insert of character ${character.id} returned no row`);
    }

    return toCharacter({ character: row, play: character.document.play });
  }

  public override async update(
    character: Character,
    expectedVersion: Version,
    edit: CharacterEdit,
  ): Promise<Character> {
    const { companions, ...audit } = edit;
    const next = toRow(character.withVersion(nextVersion(expectedVersion)));

    const saved = await this.#db.transaction(async (tx) => {
      await stampAudit(tx, audit);

      const row = await updateVersioned(tx, characters, {
        set: next,
        where: and(eq(characters.id, character.id), eq(characters.version, expectedVersion)),
        resource: 'Character',
        id: character.id,
      });

      if (companions !== undefined) {
        await writeCompanionChange(tx, character.id, companions);
      }

      const [play] = await tx
        .select({ state: characterPlay.state })
        .from(characterPlay)
        .where(eq(characterPlay.characterId, character.id))
        .limit(1);

      return { character: row, play: play?.state };
    });

    return toCharacter(saved);
  }

  public override async findPlay(id: CharacterId): Promise<CharacterPlay | undefined> {
    const [row] = await this.#db
      .select({ playRevision: characterPlay.playRevision, state: characterPlay.state })
      .from(characterPlay)
      .where(eq(characterPlay.characterId, id))
      .limit(1);

    return row === undefined ? undefined : toPlay(row);
  }

  public override async updatePlay({ id, play, expectedRevision, audit, now }: PlayWrite): Promise<CharacterPlay> {
    const row = await this.#db.transaction(async (tx) => {
      await stampAudit(tx, audit);

      return updateVersioned(tx, characterPlay, {
        set: { state: play, playRevision: nextVersion(expectedRevision), updatedAt: now.toString() },
        where: and(eq(characterPlay.characterId, id), eq(characterPlay.playRevision, expectedRevision)),
        resource: 'CharacterPlay',
        id,
      });
    });

    return toPlay(row);
  }

  public override async updatePlayAndCharacter(
    { id, play, expectedRevision, audit, now }: PlayWrite,
    character: Character,
    expectedVersion: Version,
  ): Promise<CharacterPlay> {
    const next = toRow(character.withVersion(nextVersion(expectedVersion)));

    return this.#db.transaction(async (tx) => {
      await stampAudit(tx, audit);

      await updateVersioned(tx, characters, {
        set: next,
        where: and(eq(characters.id, id), eq(characters.version, expectedVersion)),
        resource: 'Character',
        id,
      });

      const row = await updateVersioned(tx, characterPlay, {
        set: { state: play, playRevision: nextVersion(expectedRevision), updatedAt: now.toString() },
        where: and(eq(characterPlay.characterId, id), eq(characterPlay.playRevision, expectedRevision)),
        resource: 'CharacterPlay',
        id,
      });

      return toPlay(row);
    });
  }
}
