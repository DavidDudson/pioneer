import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { CAMPAIGN_PAGE_SIZE, CampaignPageQuery } from '@pioneer/campaign/domain';
import { CampaignBuilder } from '@pioneer/campaign/domain/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import type { FilterCondition } from '@pioneer/shared/kernel';
import { createTestDatabase, QueryRecorder, testDatabaseUrl, unindexedQueries } from '@pioneer/shared/server/testing';
import type { TestDatabase } from '@pioneer/shared/server/testing';
import { sql } from 'drizzle-orm';

import { DrizzleCampaignRepository } from './drizzle-campaign-repository';

/**
 * Runs against a throwaway Postgres database (see createTestDatabase).
 * Skipped when TEST_DATABASE_URL is unset; CI always sets it.
 */
const adminUrl = testDatabaseUrl();
const start = fixedClock('2026-10-10T10:00:00Z').now();

async function insertUser(database: TestDatabase, id: UserId): Promise<void> {
  const now = start.toString();
  await database.db.execute(
    sql`insert into users (id, display_name, email_verified, created_at, updated_at) values (${id}, 'Member', false, ${now}, ${now})`,
  );
}

describe.skipIf(adminUrl === undefined)('a page of the campaign list (postgres)', () => {
  const recorder = new QueryRecorder();
  const gm = UserId.parse(newId());
  const ezren = UserId.parse(newId());
  const seelah = UserId.parse(newId());
  let database: TestDatabase;
  let repository: DrizzleCampaignRepository;

  const everything = CampaignPageQuery.parse({});

  beforeAll(async () => {
    database = await createTestDatabase(adminUrl ?? '', recorder);
    repository = new DrizzleCampaignRepository(database.db);
    await Promise.all([gm, ezren, seelah].map(async (id) => insertUser(database, id)));

    const drafts = [
      new CampaignBuilder().named('Page Solo').ranBy(gm),
      new CampaignBuilder().named('Page Pair').ranBy(gm).withPlayer(ezren),
      new CampaignBuilder().named('Page Trio').ranBy(gm).withPlayer(ezren).withPlayer(seelah),
      new CampaignBuilder().named('Page 100%').ranBy(gm).withPlayer(ezren),
    ];

    for (const [index, draft] of drafts.entries()) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- the order they are made in is the order they are listed in
      await repository.insert(draft.createdAt(start.add({ minutes: index })).build());
    }
  });

  afterAll(async () => {
    await database.drop();
  });

  async function run(conditions: ReadonlyArray<FilterCondition>, page = 1): Promise<Array<string>> {
    const found = await repository.pageForMember(
      gm,
      CampaignPageQuery.parse({ filters: JSON.stringify(conditions), page }),
    );

    return found.items.map((campaign) => campaign.name);
  }

  test('holds a page of the member’s campaigns and counts every one', async () => {
    const page = await repository.pageForMember(gm, everything);
    expect(page.items.map(({ name }) => String(name))).toStrictEqual([
      'Page Solo',
      'Page Pair',
      'Page Trio',
      'Page 100%',
    ]);
    expect(page).toMatchObject({ total: 4, page: 1, pageSize: CAMPAIGN_PAGE_SIZE });
  });

  test('a full page holds a page size, and the rest are on the next', async () => {
    const full = await createTestDatabase(adminUrl ?? '', recorder);
    const crowd = new DrizzleCampaignRepository(full.db);
    const owner = UserId.parse(newId());
    await insertUser(full, owner);

    for (let index = 0; index <= Number(CAMPAIGN_PAGE_SIZE); index += 1) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- the order they are made in is the order they are listed in
      await crowd.insert(
        new CampaignBuilder()
          .named(`Crowd ${index}`)
          .ranBy(owner)
          .createdAt(start.add({ minutes: index }))
          .build(),
      );
    }

    const first = await crowd.pageForMember(owner, everything);
    const second = await crowd.pageForMember(owner, CampaignPageQuery.parse({ page: 2 }));
    await full.drop();

    expect(first.items).toHaveLength(Number(CAMPAIGN_PAGE_SIZE));
    expect(second.items.map(({ name }) => String(name))).toStrictEqual([`Crowd ${Number(CAMPAIGN_PAGE_SIZE)}`]);
    expect(Number(first.total)).toBe(Number(CAMPAIGN_PAGE_SIZE) + 1);
  });

  test('another member sees only their own campaigns', async () => {
    const page = await repository.pageForMember(seelah, everything);
    expect(page.items.map(({ name }) => String(name))).toStrictEqual(['Page Trio']);
    expect(Number(page.total)).toBe(1);
  });

  test('a page past the last is empty, and still says how many there are', async () => {
    const page = await repository.pageForMember(gm, CampaignPageQuery.parse({ page: 2 }));
    expect(page.items).toStrictEqual([]);
    expect(Number(page.total)).toBe(4);
  });

  test('the name matches any case, and its wildcards match themselves', async () => {
    expect(await run([{ property: 'name', operator: 'contains', values: ['pAiR'] }])).toStrictEqual(['Page Pair']);
    expect(await run([{ property: 'name', operator: 'contains', values: ['%'] }])).toStrictEqual(['Page 100%']);
    expect(await run([{ property: 'name', operator: 'contains', values: ['_'] }])).toStrictEqual([]);
  });

  test('the member count takes a range, either end open, and an exact count', async () => {
    expect(await run([{ property: 'members', operator: 'between', values: ['3', ''] }])).toStrictEqual(['Page Trio']);
    expect(await run([{ property: 'members', operator: 'between', values: ['', '1'] }])).toStrictEqual(['Page Solo']);
    expect(await run([{ property: 'members', operator: 'is', values: ['2'] }])).toStrictEqual([
      'Page Pair',
      'Page 100%',
    ]);
    expect(await run([{ property: 'members', operator: 'isNot', values: ['2'] }])).toStrictEqual([
      'Page Solo',
      'Page Trio',
    ]);
  });

  test('filters combine with AND, and the total counts only the matches', async () => {
    const conditions: Array<FilterCondition> = [
      { property: 'name', operator: 'contains', values: ['page'] },
      { property: 'members', operator: 'gte', values: ['2'] },
    ];

    const found = await repository.pageForMember(gm, CampaignPageQuery.parse({ filters: JSON.stringify(conditions) }));

    expect(found.items.map(({ name }) => String(name))).toStrictEqual(['Page Pair', 'Page Trio', 'Page 100%']);
    expect(Number(found.total)).toBe(3);
  });

  test('every query it issues is served by an index', async () => {
    await run([{ property: 'members', operator: 'gte', values: ['2'] }]);
    expect(await unindexedQueries(database.db, recorder)).toStrictEqual([]);
  });
});
