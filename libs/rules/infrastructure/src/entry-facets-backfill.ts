import { entryFacets } from '@pioneer/rules/sdk';
import type { ContentId } from '@pioneer/rules/sdk';
import { asc, eq, gt, sql } from 'drizzle-orm';
import type { BunSQLDatabase } from 'drizzle-orm/bun-sql';

import { contentEntries } from './content.table';

/** Entries read and fixed at a time. */
const BATCH_SIZE = 500;

/** Names the backfill on the audit rows it writes, as `stampAudit` names a command; there is no actor. */
const BACKFILL_COMMAND = 'content-facets-backfill';

/** Fixes the page of entries after `after`, then the pages after it; returns how many it fixed in all. */
async function fixFrom(db: BunSQLDatabase, after: ContentId | undefined, fixedBefore: number): Promise<number> {
  const page = await db
    .select({ id: contentEntries.id, data: contentEntries.data, facets: contentEntries.facets })
    .from(contentEntries)
    .where(after === undefined ? undefined : gt(contentEntries.id, after))
    .orderBy(asc(contentEntries.id))
    .limit(BATCH_SIZE);

  const last = page.at(-1);

  if (last === undefined) {
    return fixedBefore;
  }

  const stale = page.flatMap(({ id, data, facets }) => {
    const wanted = entryFacets(data);

    return Bun.deepEquals(facets, wanted, true) ? [] : [{ id, wanted }];
  });

  await db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('pioneer.command', ${BACKFILL_COMMAND}, true)`);
    await Promise.all(
      stale.map(async ({ id, wanted }) =>
        tx.update(contentEntries).set({ facets: wanted }).where(eq(contentEntries.id, id)),
      ),
    );
  });

  return fixFrom(db, last.id, fixedBefore + stale.length);
}

/**
 * Rewrites the `facets` of every stored entry (archived ones too, since an author may restore them) that differ from
 * what `entryFacets` makes of its `data`, and returns how many it fixed. A row written before the column existed has
 * none; one whose facet definitions have since changed is out of step the same way. Entries are read in pages by id, so
 * memory stays flat however many there are, and a second run changes nothing.
 */
export async function backfillEntryFacets(db: BunSQLDatabase): Promise<number> {
  return fixFrom(db, undefined, 0);
}
