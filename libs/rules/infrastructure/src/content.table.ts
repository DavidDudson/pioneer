import type { ContentEntryJson, ContentPackFile, PackVisibility } from '@pioneer/rules/rule-elements';
import type {
  ContentId,
  ContentKind,
  ContentLevel,
  ContentLicense,
  ContentPackId,
  ContentText,
  EntryFacets,
  EntrySlug,
  EntryTextField,
  Level,
  PackId,
  Rarity,
  RichText,
  Trait,
} from '@pioneer/rules/sdk';
import type { ContentLocale, UserId, Uuid, Version } from '@pioneer/shared/kernel';
import { sql } from 'drizzle-orm';
import {
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

/**
 * Drizzle schema for content storage (content-model.md, "Packs and storage"). Migrations live in apps/api/migrations.
 * The book registry is code, not a table (ADR-0024). The foreign key from `content_packs.owner_id` to users
 * (migration 0011, restrict since 0025) is in the migrations, not here: identity's tables are outside this context's module boundary.
 */
export const contentPacks = pgTable(
  'content_packs',
  {
    // UUIDv5 of the pack id (contentPackId), so every database agrees on it.
    id: uuid().$type<ContentPackId>().primaryKey(),
    // The pack id entries are keyed under (`player-core`); entry ids derive from it, so it is unique.
    slug: text().$type<PackId>().notNull().unique(),
    title: text().$type<ContentText>().notNull(),
    publisher: text().$type<ContentText>().notNull(),
    // Null for official packs; homebrew packs belong to the user who made them.
    ownerId: uuid().$type<UserId>(),
    visibility: text().$type<PackVisibility>().notNull(),
    license: text().$type<ContentLicense>().notNull(),
    // Goes up by one each time the pack's content changes.
    version: integer().$type<Version>().notNull(),
    // SHA-256 of the pack's canonical JSON (contentHash); the seed skips a pack whose hash hasn't changed.
    contentHash: text().notNull(),
    // The whole `pack.json`, pack-wide data such as the core rules pack's proficiency bonus table included.
    data: jsonb().$type<ContentPackFile>().notNull(),
    // Strings, not Date: Date is banned.
    updatedAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
    // Set when the owner archives a homebrew pack (ADR-0062); null is live, and official packs stay null.
    // A row is never deleted. The owner's foreign key to users (migration 0025) is restrict.
    // Never written by the content seed.
    archivedAt: timestamp({ withTimezone: true, mode: 'string' }),
  },
  // Serves the restrict when the owner's user is deleted, and a user's own packs.
  (table) => [index('content_packs_owner_id_idx').on(table.ownerId)],
);

/**
 * `content_entries.facets`: a jsonb object. The driver writes a plain jsonb column as a JSON string (a jsonb string
 * scalar, which `data` is stored as and read back from), so containment (`@>`) and the GIN index would see no keys.
 * It is cast from text on write, so the database holds the object itself.
 */
const facetsJson = customType<{ data: EntryFacets; driverData: EntryFacets }>({
  dataType: () => 'jsonb',
  toDriver: (facets) => sql`${JSON.stringify(facets)}::text::jsonb`,
});

/**
 * One row per content entry. `data` holds the whole `ContentEntry` as a pack file stores it (`ContentEntryJson`), so a row reads back through `ContentEntry.parse`; the other
 * columns copy the envelope fields the content browser filters and sorts on.
 */
export const contentEntries = pgTable(
  'content_entries',
  {
    // UUIDv5 of `<pack>/<slug>` (contentId).
    id: uuid().$type<ContentId>().primaryKey(),
    packId: uuid()
      .$type<ContentPackId>()
      .notNull()
      .references(() => contentPacks.id, { onDelete: 'cascade' }),
    kind: text().$type<ContentKind>().notNull(),
    slug: text().$type<EntrySlug>().notNull(),
    name: text().$type<ContentText>().notNull(),
    // A creature's level runs from -1; every other kind's from 0.
    level: smallint().$type<ContentLevel | Level>(),
    rarity: text().$type<Rarity>().notNull(),
    traits: text().array().$type<Array<Trait>>().notNull(),
    // What the entry gives each facet of its kind, so the server filters and counts on it: `entryFacets` of `data`.
    // Whoever writes the entry writes it, and the migrate command fixes any that are out of step.
    facets: facetsJson().notNull().default({}),
    data: jsonb().$type<ContentEntryJson>().notNull(),
    updatedAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
    // Set when an entry is archived (ADR-0062). Null is live. A row is never deleted, and the slug stays held.
    // An author archives a homebrew entry; the seed archives an official one that left its pack.
    archivedAt: timestamp({ withTimezone: true, mode: 'string' }),
  },
  (table) => [
    // A pack's entries by kind; also serves loading or clearing a whole pack.
    index('content_entries_pack_kind_idx').on(table.packId, table.kind),
    uniqueIndex('content_entries_pack_slug_idx').on(table.packId, table.slug),
    index('content_entries_traits_idx').using('gin', table.traits),
    index('content_entries_level_idx').on(table.level),
    index('content_entries_facets_idx').using('gin', sql`${table.facets} jsonb_path_ops`),
  ],
);

/** A homebrew pack that extends another pack, such as one adding feats to Player Core's classes. */
export const contentPackDeps = pgTable(
  'content_pack_deps',
  {
    // The audit log keys rows by id, so a dependency has its own; `(pack_id, depends_on)` is unique instead.
    id: uuid().$type<Uuid>().primaryKey(),
    packId: uuid()
      .$type<ContentPackId>()
      .notNull()
      .references(() => contentPacks.id, { onDelete: 'cascade' }),
    dependsOn: uuid()
      .$type<ContentPackId>()
      .notNull()
      .references(() => contentPacks.id),
  },
  (table) => [
    uniqueIndex('content_pack_deps_pack_depends_on_idx').on(table.packId, table.dependsOn),
    // Serves the foreign key check when a pack something depends on is deleted.
    index('content_pack_deps_depends_on_idx').on(table.dependsOn),
  ],
);

/**
 * An entry's translatable text, one row per locale and field (content-model.md, "Localisation"): `en` is the source and
 * every other locale falls back to it per field. Official packs' descriptions are written by the seed, beside the
 * entry's own `data`. The foreign key cascades, so a removed entry takes its texts with it.
 */
export const contentEntryTexts = pgTable(
  'content_entry_texts',
  {
    // The audit log keys rows by id, so a text has its own;
    // `(entry_id, locale, field)` is unique instead.
    id: uuid().$type<Uuid>().primaryKey(),
    entryId: uuid()
      .$type<ContentId>()
      .notNull()
      .references(() => contentEntries.id, { onDelete: 'cascade' }),
    locale: text().$type<ContentLocale>().notNull(),
    field: text().$type<EntryTextField>().notNull(),
    // Rich text for a description, a plain string for a name: the shape depends on the field.
    text: jsonb().$type<RichText | ContentText>().notNull(),
    updatedAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    uniqueIndex('content_entry_texts_entry_locale_field_idx').on(table.entryId, table.locale, table.field),
    // Serves the reads of one locale's texts: the bundles built in it and the version its manifest's ETag is taken over.
    index('content_entry_texts_locale_idx').on(table.locale),
  ],
);

/** Postgres `tsvector`: the lexemes of a text, searched with `@@`. Written and read in SQL only, so it has no JS value. */
const tsvector = customType<{ data: never; driverData: string }>({
  dataType: () => 'tsvector',
});

/**
 * What a full-text search matches an entry's words against, one row per entry and locale (content-model.md, "Search"):
 * the name weighs more than the description. `vector` is built in SQL by a trigger on `content_entries`, so whoever writes
 * an entry keeps it current, from its name and the plain text of its description, using the text search configuration the
 * locale calls for. The foreign key cascades, so a removed entry takes its vectors with it.
 */
export const contentEntrySearch = pgTable(
  'content_entry_search',
  {
    // The audit log keys rows by id, so a vector has its own; `(entry_id, locale)` is unique instead.
    id: uuid().$type<Uuid>().primaryKey(),
    entryId: uuid()
      .$type<ContentId>()
      .notNull()
      .references(() => contentEntries.id, { onDelete: 'cascade' }),
    locale: text().$type<ContentLocale>().notNull(),
    vector: tsvector().notNull(),
    updatedAt: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    uniqueIndex('content_entry_search_entry_locale_idx').on(table.entryId, table.locale),
    index('content_entry_search_vector_idx').using('gin', table.vector),
  ],
);
