import { describe, expect, test } from 'bun:test';

import { CAMPAIGN_FILTER_PROPERTIES, CampaignFilterProperty } from './campaign-filter';
import { CampaignFilters, CampaignPageQuery } from './campaign-page';

describe('CampaignPageQuery', () => {
  test('asks for the first page with no filters when given nothing', () => {
    const asked = CampaignPageQuery.parse({});

    expect(asked.filters).toStrictEqual([]);
    expect(Number(asked.page)).toBe(1);
  });

  test('takes the page as text, as a query string carries it', () => {
    expect(Number(CampaignPageQuery.parse({ page: '3' }).page)).toBe(3);
    expect(CampaignPageQuery.safeParse({ page: '0' }).success).toBe(false);
    expect(CampaignPageQuery.safeParse({ page: '1e21' }).success).toBe(false);
  });

  test('takes the filters as JSON text, checked against the listed properties', () => {
    const named = JSON.stringify([{ property: 'name', operator: 'contains', values: ['vault'] }]);

    expect(CampaignPageQuery.parse({ filters: named }).filters).toStrictEqual([
      { property: 'name', operator: 'contains', values: ['vault'] },
    ]);
  });

  test('rejects a filter on a property the list does not have', () => {
    const typo = JSON.stringify([{ property: 'started', operator: 'is', values: ['2026'] }]);

    expect(CampaignFilters.safeParse(typo).success).toBe(false);
    expect(CampaignPageQuery.safeParse({ filters: typo }).success).toBe(false);
  });

  test('rejects an operator the property’s kind does not take', () => {
    const wrong = JSON.stringify([{ property: 'members', operator: 'contains', values: ['2'] }]);

    expect(CampaignFilters.safeParse(wrong).success).toBe(false);
  });
});

describe('CampaignFilterProperty', () => {
  test('names exactly the properties the list can be filtered by', () => {
    expect(Object.keys(CAMPAIGN_FILTER_PROPERTIES)).toStrictEqual([...CampaignFilterProperty.options]);
  });
});
