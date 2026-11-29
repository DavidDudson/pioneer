import { describe, expect, test } from 'bun:test';

import { CAMPAIGN_PAGE_SIZE, CampaignPageQuery } from '@pioneer/campaign/domain';
import { CampaignBuilder, fixtureGmId } from '@pioneer/campaign/domain/testing';
import { derivedId, FixtureNamespace, Temporal, UserId } from '@pioneer/shared/kernel';
import type { FilterCondition } from '@pioneer/shared/kernel';

import { InMemoryCampaignRepository } from './in-memory-campaign-repository';

const ezren = UserId.parse(derivedId(FixtureNamespace, 'user:Ezren'));
const seelah = UserId.parse(derivedId(FixtureNamespace, 'user:Seelah'));
const start = Temporal.Instant.from('2026-01-01T00:00:00Z');

function query(conditions: ReadonlyArray<FilterCondition> = [], page = 1): CampaignPageQuery {
  return CampaignPageQuery.parse({ filters: JSON.stringify(conditions), page });
}

async function repositoryWith(...names: ReadonlyArray<string>): Promise<InMemoryCampaignRepository> {
  const repository = new InMemoryCampaignRepository();

  for (const [index, name] of names.entries()) {
    // oxlint-disable-next-line eslint/no-await-in-loop -- the order they are made in is the order they are listed in
    await repository.insert(
      new CampaignBuilder()
        .named(name)
        .createdAt(start.add({ minutes: index }))
        .build(),
    );
  }

  return repository;
}

async function namesOn(repository: InMemoryCampaignRepository, asked: CampaignPageQuery): Promise<Array<string>> {
  const page = await repository.pageForMember(fixtureGmId, asked);

  return page.items.map((campaign) => campaign.name);
}

describe('InMemoryCampaignRepository.pageForMember', () => {
  test('holds a page of the member’s campaigns and counts every one', async () => {
    const repository = await repositoryWith('Kingmaker', 'Abomination Vaults');
    const page = await repository.pageForMember(fixtureGmId, query());

    expect(page.items.map(({ name }) => String(name))).toStrictEqual(['Kingmaker', 'Abomination Vaults']);
    expect(page).toMatchObject({ total: 2, page: 1, pageSize: CAMPAIGN_PAGE_SIZE });
  });

  test('pages in the joined order, and a page past the last is empty but still counts', async () => {
    const names = Array.from({ length: CAMPAIGN_PAGE_SIZE + 1 }, (_unused, index) => `Campaign ${index}`);
    const repository = await repositoryWith(...names);

    const second = await repository.pageForMember(fixtureGmId, query([], 2));
    expect(second.items.map(({ name }) => String(name))).toStrictEqual([`Campaign ${CAMPAIGN_PAGE_SIZE}`]);
    expect(Number(second.total)).toBe(CAMPAIGN_PAGE_SIZE + 1);

    const past = await repository.pageForMember(fixtureGmId, query([], 3));
    expect(past.items).toStrictEqual([]);
    expect(Number(past.total)).toBe(CAMPAIGN_PAGE_SIZE + 1);
  });

  test('the name matches any case', async () => {
    const repository = await repositoryWith('Kingmaker', 'Abomination Vaults');

    expect(
      await namesOn(repository, query([{ property: 'name', operator: 'contains', values: ['VAULT'] }])),
    ).toStrictEqual(['Abomination Vaults']);
  });

  test('the member count takes a range, either end open, and an exact count', async () => {
    const repository = new InMemoryCampaignRepository();
    await repository.insert(new CampaignBuilder().named('Solo').build());
    await repository.insert(new CampaignBuilder().named('Pair').withPlayer(ezren).build());
    await repository.insert(new CampaignBuilder().named('Trio').withPlayer(ezren).withPlayer(seelah).build());

    const members = async (operator: 'between' | 'is' | 'gte', ...values: Array<string>): Promise<Array<string>> =>
      namesOn(repository, query([{ property: 'members', operator, values }]));

    const range = await members('between', '2', '3');
    const atLeast = await members('gte', '2');

    expect(range.toSorted()).toStrictEqual(['Pair', 'Trio']);
    expect(await members('between', '', '1')).toStrictEqual(['Solo']);
    expect(await members('is', '3')).toStrictEqual(['Trio']);
    expect(atLeast.toSorted()).toStrictEqual(['Pair', 'Trio']);
  });

  test('filters combine with AND, and the total counts only the matches', async () => {
    const repository = await repositoryWith('Kingmaker', 'Abomination Vaults', 'Kingdom of Dust');

    const page = await repository.pageForMember(
      fixtureGmId,
      query([
        { property: 'name', operator: 'contains', values: ['king'] },
        { property: 'name', operator: 'contains', values: ['dust'] },
      ]),
    );

    expect(page.items.map(({ name }) => String(name))).toStrictEqual(['Kingdom of Dust']);
    expect(Number(page.total)).toBe(1);
  });
});
