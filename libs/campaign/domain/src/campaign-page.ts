import { filtersParam, FIRST_PAGE, PageNumber, PageSize, Pg } from '@pioneer/shared/kernel';
import * as z from 'zod';

import { Campaign } from './campaign';
import { CAMPAIGN_FILTER_PROPERTIES } from './campaign-filter';

/** How many campaigns there are, across every page. */
export const CampaignCount = Pg.integer().min(0).brand<'CampaignCount'>();

export type CampaignCount = z.infer<typeof CampaignCount>;

/** The campaigns on a page of the list. */
export const CAMPAIGN_PAGE_SIZE: PageSize = PageSize.parse(24);

/** The conditions that narrow the campaign list, ANDead. Each is checked against `CAMPAIGN_FILTER_PROPERTIES`. */
export const CampaignFilters = filtersParam(CAMPAIGN_FILTER_PROPERTIES);

export type CampaignFilters = z.output<typeof CampaignFilters>;

/** The campaign list: a page of it, and the filters that narrow it. */
export const CampaignPageQuery = z.strictObject({
  filters: CampaignFilters,
  page: PageNumber.default(FIRST_PAGE),
});

export type CampaignPageQuery = z.output<typeof CampaignPageQuery>;

/** One page of the campaign list with the count behind it, so a client can say "page 2 of 5". */
export const CampaignPage = z.object({
  items: z.array(Campaign.codec),
  total: CampaignCount,
  page: PageNumber,
  pageSize: PageSize,
});

export type CampaignPage = z.output<typeof CampaignPage>;
