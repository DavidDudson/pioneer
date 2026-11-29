import { CAMPAIGN_FILTER_PROPERTIES } from '@pioneer/campaign/domain';
import type { CampaignFilterProperty } from '@pioneer/campaign/domain';
import type { FilterColumn } from '@pioneer/shared/server';
import { sql } from 'drizzle-orm';

import { campaignMembers, campaigns } from './campaign.table';

/** How many members a campaign has: a correlated count, as the members are rows of their own. */
const memberCount = sql`(select count(*) from ${campaignMembers} where ${campaignMembers.campaignId} = ${campaigns.id})`;

/** Where each filterable campaign property lives; the kinds are the ones the contract validated against. */
export const CAMPAIGN_FILTER_COLUMNS = {
  name: { column: campaigns.name, kind: CAMPAIGN_FILTER_PROPERTIES.name },
  members: { column: memberCount, kind: CAMPAIGN_FILTER_PROPERTIES.members },
} as const satisfies Record<CampaignFilterProperty, FilterColumn>;
