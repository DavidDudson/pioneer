import { CAMPAIGN_FILTER_PROPERTIES, CampaignFilterProperty } from '@pioneer/campaign/domain';
import { CampaignBuilder, fixtureGmId } from '@pioneer/campaign/domain/testing';
import { derivedId, FixtureNamespace, UserId } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { CAMPAIGN_PROPERTIES, CampaignColumnMessage, CampaignPropertyId } from './campaign-properties';

const ids = CAMPAIGN_PROPERTIES.map(({ id }) => id);

describe('the campaign property list', () => {
  it('lists the properties in the order a table shows them, each under its own header', () => {
    expect(ids).toStrictEqual(['name', 'members', 'started']);
    expect(CAMPAIGN_PROPERTIES.map(({ label }) => label)).toStrictEqual(Object.values(CampaignColumnMessage));
  });

  it('has a property for every id the list can be filtered by', () => {
    for (const filterable of CampaignFilterProperty.options) {
      expect(ids).toContain(filterable);
    }

    expect(Object.keys(CAMPAIGN_FILTER_PROPERTIES)).toStrictEqual([...CampaignFilterProperty.options]);
  });

  it('reads each value from the campaign', () => {
    const player = UserId.parse(derivedId(FixtureNamespace, 'user:Ezren'));
    const campaign = new CampaignBuilder().named('Kingmaker').ranBy(fixtureGmId).withPlayer(player).build();
    const read = Object.fromEntries(CAMPAIGN_PROPERTIES.map(({ id, value }) => [id, value(campaign)]));

    expect(read).toStrictEqual({ name: 'Kingmaker', members: 2, started: campaign.createdAt });
  });

  it('names its ids as a type, so a typo in one does not compile', () => {
    const known: CampaignPropertyId = CampaignPropertyId.Members;

    // @ts-expect-error -- "unlisted" is not a campaign property id.
    const typo: CampaignPropertyId = 'unlisted';

    expect([known, typo]).toStrictEqual(['members', 'unlisted']);
  });
});
