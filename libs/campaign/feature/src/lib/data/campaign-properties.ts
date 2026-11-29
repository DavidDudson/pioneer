import type { Campaign } from '@pioneer/campaign/domain';
import { PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor } from '@pioneer/frontier/data';
import type { ValueOf } from '@pioneer/shared/kernel';

/** The ids of a campaign's properties, which a table is asked to show by. */
export const CampaignPropertyId = {
  Name: 'name',
  Members: 'members',
  Started: 'started',
} as const;

export type CampaignPropertyId = ValueOf<typeof CampaignPropertyId>;

/** The headers of the campaign properties, spelled out in full so the key check sees them. */
export const CampaignColumnMessage = {
  Name: 'campaign.list.columns.name',
  Members: 'campaign.list.columns.members',
  Started: 'campaign.list.columns.started',
} as const;

const NAME_PROPERTY: PropertyDescriptor<Campaign, unknown, CampaignPropertyId> = {
  id: CampaignPropertyId.Name,
  label: CampaignColumnMessage.Name,
  kind: PropertyKindId.Text,
  value: (campaign) => campaign.name,
  hideable: false,
  width: 'md',
};

const MEMBERS_PROPERTY: PropertyDescriptor<Campaign, unknown, CampaignPropertyId> = {
  id: CampaignPropertyId.Members,
  label: CampaignColumnMessage.Members,
  kind: PropertyKindId.Number,
  value: (campaign) => campaign.members.length,
  width: 'sm',
};

const STARTED_PROPERTY: PropertyDescriptor<Campaign, unknown, CampaignPropertyId> = {
  id: CampaignPropertyId.Started,
  label: CampaignColumnMessage.Started,
  kind: PropertyKindId.Date,
  value: (campaign) => campaign.createdAt,
  width: 'md',
};

/**
 * What a campaign has, in the order a table lists it. A table picks the ids it shows, so a new property is one entry
 * here. Every property the list can be filtered by (`CampaignFilterProperty`) is one of these.
 */
export const CAMPAIGN_PROPERTIES: ReadonlyArray<PropertyDescriptor<Campaign, unknown, CampaignPropertyId>> = [
  NAME_PROPERTY,
  MEMBERS_PROPERTY,
  STARTED_PROPERTY,
];
