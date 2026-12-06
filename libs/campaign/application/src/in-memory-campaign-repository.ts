import { Campaign, CAMPAIGN_FILTER_PROPERTIES, CAMPAIGN_PAGE_SIZE, CampaignCount } from '@pioneer/campaign/domain';
import type {
  CampaignFilterProperty,
  CampaignId,
  CampaignInvite,
  CampaignMember,
  CampaignPage,
  CampaignPageQuery,
} from '@pioneer/campaign/domain';
import { conditionHolds, nextVersion, VersionConflictError } from '@pioneer/shared/kernel';
import type {
  FilterCondition,
  FilterKind,
  FilterProperties,
  FilterValue,
  Temporal,
  UserId,
  Version,
} from '@pioneer/shared/kernel';

import { CampaignRepository } from './campaign-repository';
import type { CampaignAudit } from './campaign-repository';

/** A campaign with the moment the listing member joined it. */
interface Joined {
  readonly campaign: Campaign;
  readonly joinedAt: Temporal.Instant;
}

const KINDS: FilterProperties = CAMPAIGN_FILTER_PROPERTIES;

/** What each filterable property reads from a campaign. */
const READ = {
  name: (campaign) => campaign.name,
  members: (campaign) => campaign.members.length,
} as const satisfies Readonly<Record<CampaignFilterProperty, (campaign: Campaign) => FilterValue>>;

const READERS = new Map<string, (campaign: Campaign) => FilterValue>(Object.entries(READ));

/** Whether `campaign` passes every condition; no conditions pass all. */
function matches(campaign: Campaign, conditions: ReadonlyArray<FilterCondition>): boolean {
  return conditions.every((condition) => {
    const kind: FilterKind | undefined = KINDS[condition.property];

    return kind !== undefined && conditionHolds(kind, condition, READERS.get(condition.property)?.(campaign));
  });
}

/** Repository adapter for tests and local experiments. */
export class InMemoryCampaignRepository extends CampaignRepository {
  readonly #rows = new Map<CampaignId, Campaign>();
  readonly #archived = new Set<CampaignId>();
  readonly #audits: Array<CampaignAudit> = [];

  /** What archive and restore were stamped with, in order. */
  public get audits(): ReadonlyArray<CampaignAudit> {
    return this.#audits;
  }

  public override async pageForMember(userId: UserId, query: CampaignPageQuery): Promise<CampaignPage> {
    const matching = this.#joinedBy(userId, (campaign) => !this.#archived.has(campaign.id)).filter((campaign) =>
      matches(campaign, query.filters),
    );

    const start = (query.page - 1) * CAMPAIGN_PAGE_SIZE;

    return {
      items: matching.slice(start, start + CAMPAIGN_PAGE_SIZE),
      total: CampaignCount.parse(matching.length),
      page: query.page,
      pageSize: CAMPAIGN_PAGE_SIZE,
    };
  }

  public override async listArchivedForGm(gmId: UserId): Promise<ReadonlyArray<Campaign>> {
    return this.#joinedBy(gmId, (campaign) => this.#archived.has(campaign.id) && campaign.gmId === gmId);
  }

  /** The campaigns `userId` is a member of that `keep` accepts, in the order they joined; campaign id breaks ties. */
  #joinedBy(userId: UserId, keep: (campaign: Campaign) => boolean): ReadonlyArray<Campaign> {
    return [...this.#rows.values()]
      .filter((campaign) => keep(campaign))
      .flatMap((campaign): Array<Joined> => {
        const member = campaign.members.find((candidate) => candidate.userId === userId);

        return member === undefined ? [] : [{ campaign, joinedAt: member.joinedAt }];
      })
      .toSorted(
        (left, right) =>
          left.joinedAt.epochMilliseconds - right.joinedAt.epochMilliseconds ||
          left.campaign.id.localeCompare(right.campaign.id),
      )
      .map(({ campaign }) => campaign);
  }

  public override async findById(id: CampaignId): Promise<Campaign | undefined> {
    return this.#archived.has(id) ? undefined : this.#rows.get(id);
  }

  public override async findArchivedById(id: CampaignId): Promise<Campaign | undefined> {
    return this.#archived.has(id) ? this.#rows.get(id) : undefined;
  }

  public override async archive(id: CampaignId, _now: Temporal.Instant, audit: CampaignAudit): Promise<void> {
    this.#audits.push(audit);

    if (this.#rows.has(id)) {
      this.#archived.add(id);
    }
  }

  public override async restore(id: CampaignId, audit: CampaignAudit): Promise<void> {
    this.#audits.push(audit);
    this.#archived.delete(id);
  }

  public override async insert(campaign: Campaign): Promise<Campaign> {
    this.#rows.set(campaign.id, campaign);

    return campaign;
  }

  /** Stores the member as given; checking the invite is left to the service, as nothing here races. */
  public override async joinByInvite(invite: CampaignInvite, member: CampaignMember): Promise<Campaign | undefined> {
    const campaign = this.#archived.has(invite.campaignId) ? undefined : this.#rows.get(invite.campaignId);

    if (campaign === undefined) {
      return undefined;
    }

    if (campaign.roleOf(member.userId) !== undefined) {
      return campaign;
    }

    const joined = new Campaign({
      id: campaign.id,
      version: nextVersion(campaign.version),
      name: campaign.name,
      gmId: campaign.gmId,
      members: [...campaign.members, member],
      createdAt: campaign.createdAt,
    });

    this.#rows.set(campaign.id, joined);

    return joined;
  }

  public override async updateMembers(campaign: Campaign, expectedVersion: Version): Promise<Campaign> {
    const stored = this.#rows.get(campaign.id);

    if (stored?.version !== expectedVersion || this.#archived.has(campaign.id)) {
      throw new VersionConflictError('Campaign', campaign.id);
    }

    this.#rows.set(campaign.id, campaign);

    return campaign;
  }
}
