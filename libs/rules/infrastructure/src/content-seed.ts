import { ContentEntry, PackVisibility } from '@pioneer/rules/rule-elements';
import type { PackContents, PackContentsLoader } from '@pioneer/rules/rule-elements';
import { contentPackId, entryFacets, EntryTextField } from '@pioneer/rules/sdk';
import type { ContentLevel, ContentPackId, Level, PackId } from '@pioneer/rules/sdk';
import { FIRST_VERSION, newId, nextVersion, SOURCE_CONTENT_LOCALE } from '@pioneer/shared/kernel';
import type { Clock, ValueOf, Version } from '@pioneer/shared/kernel';
import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import type { BunSQLDatabase, BunSQLQueryResultHKT } from 'drizzle-orm/bun-sql';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import * as z from 'zod';

import { contentHash } from './content-hash';
import { contentEntries, contentEntryTexts, contentPacks } from './content.table';

type Database = BunSQLDatabase;

/** The database or a transaction on it: what the seed's writes run on. */
type Executor = PgDatabase<BunSQLQueryResultHKT>;

type EntryRow = typeof contentEntries.$inferInsert;

type TextRow = typeof contentEntryTexts.$inferInsert;

/** First key of the advisory lock a pack's seed holds; the second is the pack. Every seeder must use the same one. */
const SEED_LOCK = 109_002;

/** Names the seed on the audit rows it writes, as `stampAudit` names a command; there is no actor. */
const SEED_COMMAND = 'content-seed';

/** Entries per insert: 11 parameters each stays well under Postgres's 65,535 per statement. */
const BATCH_SIZE = 1000;

export const SeedOutcome = {
  /** The pack is new or its hash changed, so its rows were written. */
  Seeded: 'seeded',
  /** The stored hash matched; nothing was written. */
  Unchanged: 'unchanged',
} as const;

export type SeedOutcome = ValueOf<typeof SeedOutcome>;

/** What seeding one pack did. */
export interface PackSeed {
  readonly pack: PackId;
  readonly outcome: SeedOutcome;
  /** The pack row's version afterwards: one more than before when seeded. */
  readonly version: Version;
  /** Entries no longer in the pack, archived (ADR-0062). */
  readonly archived: number;
}

/** One pack's seed in progress: its checked files, their hash, and the transaction and time it writes with. */
interface PackWrite {
  readonly tx: Executor;
  readonly contents: PackContents;
  readonly hash: string;
  readonly at: string;
}

interface StoredPack {
  /** Whether the stored hash is the one being seeded. */
  readonly unchanged: boolean;
  readonly version: Version;
}

function batches<Item>(items: ReadonlyArray<Item>): ReadonlyArray<ReadonlyArray<Item>> {
  const count = Math.ceil(items.length / BATCH_SIZE);

  return Array.from({ length: count }, (_unused, index) => items.slice(index * BATCH_SIZE, (index + 1) * BATCH_SIZE));
}

/** Kinds without a level (a language, a sense) have no `level` key at all. */
function levelOf(entry: ContentEntry): ContentLevel | Level | undefined {
  return 'level' in entry ? entry.level : undefined;
}

/** The row that stores `entry` in the pack `packId`, as written at `at`. */
export function contentEntryRow(packId: ContentPackId, entry: ContentEntry, at: string): EntryRow {
  const { id, kind, slug, name, rarity, traits } = entry;

  return {
    id,
    packId,
    kind,
    slug,
    name,
    level: levelOf(entry),
    rarity,
    traits: [...traits],
    facets: entryFacets(entry),
    data: z.encode(ContentEntry, entry),
    updatedAt: at,
  };
}

function entryRow(write: PackWrite, entry: ContentEntry): EntryRow {
  return contentEntryRow(contentPackId(write.contents.file.id), entry, write.at);
}

async function upsertPack(write: PackWrite, stored: StoredPack | undefined): Promise<Version> {
  const { file } = write.contents;
  const version = stored === undefined ? FIRST_VERSION : nextVersion(stored.version);

  const pack = {
    title: file.title,
    publisher: file.publisher,
    license: file.license,
    version,
    contentHash: write.hash,
    data: file,
    updatedAt: write.at,
  };

  // Only an official row (no owner) is ever updated, so an official pack never lands on a homebrew one.
  const written = await write.tx
    .insert(contentPacks)
    .values({ id: contentPackId(file.id), slug: file.id, visibility: PackVisibility.Public, ...pack })
    .onConflictDoUpdate({ target: contentPacks.id, set: pack, setWhere: isNull(contentPacks.ownerId) })
    .returning({ id: contentPacks.id });

  if (written.length === 0) {
    throw new Error(`Pack "${file.id}" is a homebrew pack; an official pack cannot replace it`);
  }

  return version;
}

/** Inserts new entries and rewrites changed ones; an unchanged entry keeps its row and its `updated_at`. */
async function upsertEntries(write: PackWrite): Promise<void> {
  const set = {
    kind: sql`excluded.kind`,
    slug: sql`excluded.slug`,
    name: sql`excluded.name`,
    level: sql`excluded.level`,
    rarity: sql`excluded.rarity`,
    traits: sql`excluded.traits`,
    facets: sql`excluded.facets`,
    data: sql`excluded.data`,
    updatedAt: sql`excluded.updated_at`,
    // An entry that left the pack and is back in it is live again.
    archivedAt: sql`null`,
  };

  const setWhere = sql`${contentEntries.data} is distinct from excluded.data or ${contentEntries.facets} is distinct from excluded.facets or ${contentEntries.archivedAt} is not null`;
  await Promise.all(
    batches(write.contents.entries).map(async (batch) =>
      write.tx
        .insert(contentEntries)
        .values(batch.map((entry) => entryRow(write, entry)))
        .onConflictDoUpdate({ target: contentEntries.id, set, setWhere }),
    ),
  );
}

/** Archives the pack's live entries that are no longer in it (ADR-0062: never deleted); returns how many. */
async function archiveStale(write: PackWrite): Promise<number> {
  // One array literal, so one parameter however many entries the pack has; ids are UUIDs, which need no quoting.
  const kept = `{${write.contents.entries.map((entry) => entry.id).join(',')}}`;

  const stale = and(
    eq(contentEntries.packId, contentPackId(write.contents.file.id)),
    isNull(contentEntries.archivedAt),
    sql`${contentEntries.id} <> all(${kept}::uuid[])`,
  );

  const archived = await write.tx
    .update(contentEntries)
    .set({ archivedAt: write.at })
    .where(stale)
    .returning({ id: contentEntries.id });

  return archived.length;
}

/** The entries of the pack that have a description: only they have a text row. */
function described(write: PackWrite): ReadonlyArray<ContentEntry> {
  return write.contents.entries.filter((entry) => entry.description.length > 0);
}

/** Writes the source-locale description of each entry that has one, rewriting those that changed. */
async function upsertTexts(write: PackWrite): Promise<void> {
  const set = { text: sql`excluded.text`, updatedAt: sql`excluded.updated_at` };
  const setWhere = sql`${contentEntryTexts.text} is distinct from excluded.text`;
  await Promise.all(
    batches(described(write)).map(async (batch) =>
      write.tx
        .insert(contentEntryTexts)
        .values(
          batch.map((entry): TextRow => ({
            id: newId(),
            entryId: entry.id,
            locale: SOURCE_CONTENT_LOCALE,
            field: EntryTextField.Description,
            text: entry.description,
            updatedAt: write.at,
          })),
        )
        .onConflictDoUpdate({
          target: [contentEntryTexts.entryId, contentEntryTexts.locale, contentEntryTexts.field],
          set,
          setWhere,
        }),
    ),
  );
}

/**
 * Deletes the pack's source-locale descriptions of entries that no longer have one. Translations are not the seed's:
 * it neither writes nor deletes them.
 */
async function removeStaleTexts(write: PackWrite): Promise<void> {
  const kept = `{${described(write)
    .map((entry) => entry.id)
    .join(',')}}`;

  const packEntries = write.tx
    .select({ id: contentEntries.id })
    .from(contentEntries)
    .where(eq(contentEntries.packId, contentPackId(write.contents.file.id)));

  const stale = and(
    inArray(contentEntryTexts.entryId, packEntries),
    eq(contentEntryTexts.locale, SOURCE_CONTENT_LOCALE),
    eq(contentEntryTexts.field, EntryTextField.Description),
    sql`${contentEntryTexts.entryId} <> all(${kept}::uuid[])`,
  );

  await write.tx.delete(contentEntryTexts).where(stale);
}

async function seedPack(db: Database, contents: PackContents, at: string): Promise<PackSeed> {
  const pack = contents.file.id;
  const hash = contentHash(contents);

  return db.transaction(async (tx): Promise<PackSeed> => {
    // Seeds of one pack run one at a time, so a second waits and then finds the hash the first stored.
    await tx.execute(sql`select pg_advisory_xact_lock(${SEED_LOCK}, hashtext(${pack}))`);

    const [stored] = await tx
      .select({ unchanged: sql<boolean>`${contentPacks.contentHash} = ${hash}`, version: contentPacks.version })
      .from(contentPacks)
      .where(eq(contentPacks.id, contentPackId(pack)));

    if (stored?.unchanged === true) {
      return { pack, outcome: SeedOutcome.Unchanged, version: stored.version, archived: 0 };
    }

    await tx.execute(sql`select set_config('pioneer.command', ${SEED_COMMAND}, true)`);
    const write: PackWrite = { tx, contents, hash, at };
    const version = await upsertPack(write, stored);
    await upsertEntries(write);
    await upsertTexts(write);
    const archived = await archiveStale(write);
    await removeStaleTexts(write);

    return { pack, outcome: SeedOutcome.Seeded, version, archived };
  });
}

/**
 * Upserts official packs into the content tables by id (content-model.md, "Packs and storage"). Every pack is loaded
 * and checked before anything is written. Each pack is seeded in one transaction: its row and entries are upserted
 * and entries no longer in it are archived, so a pack that fails leaves its previous rows as they were. A pack whose
 * `content_hash` matches is skipped without writing, so a re-seed of unchanged packs changes nothing.
 */
export async function seedContentPacks(
  db: Database,
  packs: ReadonlyArray<PackContentsLoader>,
  clock: Clock,
): Promise<ReadonlyArray<PackSeed>> {
  const contents = await Promise.all(packs.map(async (pack) => pack.load()));
  const at = clock.now().toString();

  return Promise.all(contents.map(async (pack) => seedPack(db, pack, at)));
}
