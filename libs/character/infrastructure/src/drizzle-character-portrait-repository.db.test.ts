import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { CharacterCommand } from '@pioneer/character/domain';
import type { CharacterId } from '@pioneer/character/domain';
import { CharacterBuilder } from '@pioneer/character/domain/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { createTestDatabase, QueryRecorder, testDatabaseUrl, unindexedQueries } from '@pioneer/shared/server/testing';
import type { TestDatabase } from '@pioneer/shared/server/testing';
import { sql } from 'drizzle-orm';

import { DrizzleCharacterPortraitRepository } from './drizzle-character-portrait-repository';
import { DrizzleCharacterRepository } from './drizzle-character-repository';

/** Runs against a throwaway Postgres database (see createTestDatabase); skipped without TEST_DATABASE_URL. */
const adminUrl = testDatabaseUrl();
const NOW = fixedClock('2026-10-12T10:00:00Z').now();
const LATER = NOW.add({ minutes: 1 });

describe.skipIf(adminUrl === undefined)('DrizzleCharacterPortraitRepository (postgres)', () => {
  const recorder = new QueryRecorder();
  let database: TestDatabase;
  let portraits: DrizzleCharacterPortraitRepository;
  let created = 0;

  /** A fresh character with a fresh owner; the builder derives the id from the name, so each gets its own. */
  async function newCharacter(): Promise<CharacterId> {
    const owner = UserId.parse(newId());
    const at = NOW.toString();
    await database.db.execute(
      sql`insert into users (id, display_name, email_verified, created_at, updated_at) values (${owner}, 'Owner', false, ${at}, ${at})`,
    );

    created += 1;
    const character = new CharacterBuilder().named(`Kyra ${created}`).ownedBy(owner).build();
    await new DrizzleCharacterRepository(database.db).insert(character, {
      actor: owner,
      command: CharacterCommand.CreateCharacter,
    });

    return character.id;
  }

  beforeAll(async () => {
    database = await createTestDatabase(adminUrl ?? '', recorder);
    portraits = new DrizzleCharacterPortraitRepository(database.db);
  });

  afterAll(async () => {
    await database.drop();
  });

  test('a character with no portrait has none', async () => {
    expect(await portraits.read(await newCharacter())).toBeUndefined();
  });

  test('the bytes come back as stored, and a later one replaces them', async () => {
    const kyra = await newCharacter();
    await portraits.save(kyra, { full: Uint8Array.of(0, 1, 255), thumb: Uint8Array.of(7), updatedAt: NOW });
    await portraits.save(kyra, { full: Uint8Array.of(9, 9), thumb: Uint8Array.of(8), updatedAt: LATER });
    const found = await portraits.read(kyra);

    const stored = [[...(found?.full ?? [])], [...(found?.thumb ?? [])], found?.updatedAt.epochMilliseconds];
    expect(stored).toStrictEqual([[9, 9], [8], LATER.epochMilliseconds]);
  });

  test('removing leaves none, and removing none is fine', async () => {
    const kyra = await newCharacter();
    await portraits.save(kyra, { full: Uint8Array.of(1), thumb: Uint8Array.of(1), updatedAt: NOW });
    await portraits.remove(kyra);
    await portraits.remove(kyra);
    expect(await portraits.read(kyra)).toBeUndefined();
  });

  test('every query the repository issued is served by an index', async () => {
    expect(await unindexedQueries(database.db, recorder)).toStrictEqual([]);
  });
});
