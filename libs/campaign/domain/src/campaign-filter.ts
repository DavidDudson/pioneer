import { FilterKind } from '@pioneer/shared/kernel';
import type { FilterProperties } from '@pioneer/shared/kernel';
import * as z from 'zod';

/** The ids of the properties the campaign list can be filtered by. A typo in one fails to compile. */
export const CampaignFilterProperty = z.enum(['name', 'members']);

export type CampaignFilterProperty = z.output<typeof CampaignFilterProperty>;

/** The filterable campaign properties; no started entry, as filters have no date kind. */
export const CAMPAIGN_FILTER_PROPERTIES = {
  name: FilterKind.Text,
  members: FilterKind.Number,
} as const satisfies FilterProperties<CampaignFilterProperty>;
