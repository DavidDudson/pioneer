import { CAMPAIGN_FILTER_PROPERTIES } from '@pioneer/campaign/domain';
import { describe, expect, it } from 'vitest';

import { campaignFilterCodec, campaignFilterFields, isNarrowed, wireCampaignFilters } from './campaign-filters';

describe('the campaign filters', () => {
  it('offers a field for each property the list can be filtered by', () => {
    const fields = campaignFilterFields((key) => key);

    expect(fields.map(({ id }) => id)).toStrictEqual(Object.keys(CAMPAIGN_FILTER_PROPERTIES));
    expect(fields.map(({ kind }) => kind)).toStrictEqual(['text', 'range']);
  });

  it('reads chips back from link text', () => {
    const codec = campaignFilterCodec();
    const chips = [{ field: 'members', operator: 'between' as const, values: ['2', '4'] }];

    expect(codec.decode(codec.encode(chips))).toStrictEqual(chips);
  });

  it('sends chips under property, and the words as a name condition', () => {
    expect(wireCampaignFilters([{ field: 'members', operator: 'is', values: ['3'] }], ' king ')).toStrictEqual([
      { property: 'members', operator: 'is', values: ['3'] },
      { property: 'name', operator: 'contains', values: ['king'] },
    ]);
    expect(wireCampaignFilters([], '  ')).toStrictEqual([]);
  });

  it('leaves out a chip the server would refuse', () => {
    expect(
      wireCampaignFilters(
        [
          { field: 'members', operator: 'is', values: ['40000'] },
          { field: 'members', operator: 'is', values: ['1.5'] },
          { field: 'members', operator: 'is', values: ['3'] },
        ],
        '',
      ),
    ).toStrictEqual([{ property: 'members', operator: 'is', values: ['3'] }]);
  });

  it('says whether the list is narrowed', () => {
    expect(isNarrowed([], '')).toBe(false);
    expect(isNarrowed([], 'a')).toBe(true);
    expect(isNarrowed([{ field: 'name', operator: 'is', values: ['a'] }], '')).toBe(true);
  });
});
