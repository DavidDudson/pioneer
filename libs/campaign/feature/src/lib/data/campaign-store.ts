import { computed, inject, Injectable, signal } from '@angular/core';
import { CampaignContract, CampaignId, CampaignRole } from '@pioneer/campaign/domain';
import type {
  Campaign,
  CampaignInviteId,
  CampaignMemberId,
  CampaignPacks,
  CampaignPage,
  CampaignPageQuery,
  CampaignParty,
  CampaignRoster,
  CampaignVariantRules,
  CharacterId,
  CreateCampaignBody,
  EnabledPackId,
  EnabledVariantRuleId,
  InviteSummary,
  InviteToken,
  IssuedInvite,
} from '@pioneer/campaign/domain';
import { FilterOperator, FIRST_PAGE } from '@pioneer/shared/kernel';
import type { PageNumber } from '@pioneer/shared/kernel';
import { ApiClient } from '@pioneer/shared/web';
import { injectQuery, keepPreviousData, QueryClient } from '@tanstack/angular-query-experimental';

/** TanStack Query keys for the campaign feature. */
const campaignKeys = {
  all: ['campaigns'] as const,
  list: () => [...campaignKeys.all, 'list'] as const,
  detail: (id: string | undefined) => [...campaignKeys.all, 'detail', id] as const,
  roster: (id: string | undefined) => [...campaignKeys.all, 'roster', id] as const,
  invites: (id: string | undefined) => [...campaignKeys.all, 'invites', id] as const,
  party: (id: string | undefined) => [...campaignKeys.all, 'party', id] as const,
  packs: (id: string | undefined) => [...campaignKeys.all, 'packs', id] as const,
  variantRules: (id: string | undefined) => [...campaignKeys.all, 'variant-rules', id] as const,
};

/** The API query for a search and a page: the search is a name condition, and none is no condition. */
function pageQuery(search: string, page: PageNumber): CampaignPageQuery {
  return {
    filters: search === '' ? [] : [{ property: 'name', operator: FilterOperator.Contains, values: [search] }],
    page,
  };
}

/** The route's campaign id, parsed; a malformed one fails the query that asked. */
function parsedId(id: string | undefined): CampaignId {
  if (id === undefined) {
    throw new Error('No campaign selected');
  }

  return CampaignId.parse(id);
}

/**
 * Server state for the campaign feature, cached by TanStack Query. The UI owns each command's
 * pending/success/error state (`fr-async-*`). Provided per route.
 */
@Injectable()
export class CampaignStore {
  readonly #api = inject(ApiClient);
  readonly #client = inject(QueryClient);
  /** The route's id as given; parsed by the query, so a malformed one is a failed load, not a thrown binding. */
  readonly #selectedId = signal<string | undefined>(undefined);

  /** Text the listed campaigns' names must contain; empty lists them all. */
  public readonly search = signal('');
  /** The page of the list on screen, counted from 1. */
  public readonly page = signal<PageNumber>(FIRST_PAGE);

  /** One page of the campaigns the user is in, as GM or player, narrowed by `search`. The page on screen stays until the next loads. */
  public readonly list = injectQuery(() => {
    const search = this.search();
    const page = this.page();

    return {
      queryKey: [...campaignKeys.list(), { search, page }] as const,
      queryFn: async (): Promise<CampaignPage> =>
        this.#api.call(CampaignContract.list, { params: {}, query: pageQuery(search, page), body: undefined }),
      placeholderData: keepPreviousData,
    };
  });

  /** Narrows the list to names containing `text`, back on its first page. */
  public searchFor(text: string): void {
    this.search.set(text.trim());
    this.page.set(FIRST_PAGE);
  }

  /** The open campaign. */
  public readonly selected = injectQuery(() => {
    const id = this.#selectedId();

    return {
      queryKey: campaignKeys.detail(id),
      queryFn: async (): Promise<Campaign> =>
        this.#api.call(CampaignContract.get, { params: { id: parsedId(id) }, body: undefined }),
      enabled: id !== undefined,
    };
  });

  /** The open campaign's members with their names, and the user's role in it. */
  public readonly roster = injectQuery(() => {
    const id = this.#selectedId();

    return {
      queryKey: campaignKeys.roster(id),
      queryFn: async (): Promise<CampaignRoster> =>
        this.#api.call(CampaignContract.roster, { params: { id: parsedId(id) }, body: undefined }),
      enabled: id !== undefined,
    };
  });

  /** True once the roster says the user runs the open campaign. */
  public readonly isGm = computed(() => this.roster.data()?.viewerRole === CampaignRole.Gm);

  /** The open campaign's working invites; only its GM may see them, so it waits for the roster. */
  public readonly invites = injectQuery(() => {
    const id = this.#selectedId();

    return {
      queryKey: campaignKeys.invites(id),
      queryFn: async (): Promise<Array<InviteSummary>> =>
        this.#api.call(CampaignContract.invites, { params: { id: parsedId(id) }, body: undefined }),
      enabled: id !== undefined && this.isGm(),
    };
  });

  /** The open campaign's party, and the user's characters that could join it. */
  public readonly party = injectQuery(() => {
    const id = this.#selectedId();

    return {
      queryKey: campaignKeys.party(id),
      queryFn: async (): Promise<CampaignParty> =>
        this.#api.call(CampaignContract.party, { params: { id: parsedId(id) }, body: undefined }),
      enabled: id !== undefined,
    };
  });

  /** The open campaign's packs, and for its GM the ones they could enable. */
  public readonly packs = injectQuery(() => {
    const id = this.#selectedId();

    return {
      queryKey: campaignKeys.packs(id),
      queryFn: async (): Promise<CampaignPacks> =>
        this.#api.call(CampaignContract.packs, { params: { id: parsedId(id) }, body: undefined }),
      enabled: id !== undefined,
    };
  });

  /** The open campaign's variant rules, and for its GM the ones they could enable. */
  public readonly variantRules = injectQuery(() => {
    const id = this.#selectedId();

    return {
      queryKey: campaignKeys.variantRules(id),
      queryFn: async (): Promise<CampaignVariantRules> =>
        this.#api.call(CampaignContract.variantRules, { params: { id: parsedId(id) }, body: undefined }),
      enabled: id !== undefined,
    };
  });

  public select(id: string): void {
    this.#selectedId.set(id);
  }

  public async create(body: CreateCampaignBody): Promise<Campaign> {
    const campaign = await this.#api.call(CampaignContract.create, { params: {}, body });
    this.#client.setQueryData(campaignKeys.detail(campaign.id), campaign);
    // Stale, not refetched now: the list refetches when it is next shown, so navigation isn't held up.
    await this.#client.invalidateQueries({ queryKey: campaignKeys.list(), refetchType: 'none' });

    return campaign;
  }

  /** A new invite to the open campaign. Its token is in the result and nowhere else. */
  public async createInvite(id: CampaignId): Promise<IssuedInvite> {
    const issued = await this.#api.call(CampaignContract.createInvite, { params: { id }, body: undefined });
    // A list fetch already in flight predates this invite and would overwrite it.
    await this.#client.cancelQueries({ queryKey: campaignKeys.invites(id) });
    this.#client.setQueryData(campaignKeys.invites(id), (invites: Array<InviteSummary> | undefined) => [
      issued.invite,
      ...(invites ?? []),
    ]);

    return issued;
  }

  /**
   * Revokes an invite. Its row stays, marked revoked, until the list next loads: removing it at once
   * would drop the focus on its button and the button's confirmation with it.
   */
  public async revokeInvite(id: CampaignId, inviteId: CampaignInviteId): Promise<void> {
    const revoked = await this.#api.call(CampaignContract.revokeInvite, { params: { id, inviteId }, body: undefined });
    await this.#client.cancelQueries({ queryKey: campaignKeys.invites(id) });
    this.#client.setQueryData(campaignKeys.invites(id), (invites: Array<InviteSummary> | undefined) =>
      (invites ?? []).map((invite) => (invite.id === inviteId ? revoked : invite)),
    );
  }

  /** Joins the campaign an invite belongs to; the user's list and its roster are stale after. */
  public async join(token: InviteToken): Promise<Campaign> {
    const campaign = await this.#api.call(CampaignContract.join, { params: {}, body: { token } });
    this.#client.setQueryData(campaignKeys.detail(campaign.id), campaign);
    await this.#client.invalidateQueries({ queryKey: campaignKeys.list(), refetchType: 'none' });
    await this.#client.invalidateQueries({ queryKey: campaignKeys.roster(campaign.id), refetchType: 'none' });

    return campaign;
  }

  /**
   * The GM removes a player. Their row stays until the roster next loads, so the focused button and its
   * confirmation survive. The campaign's member count refreshes now, and so does the party, as their
   * characters left with them.
   */
  public async removeMember(id: CampaignId, memberId: CampaignMemberId): Promise<void> {
    await this.#api.call(CampaignContract.removeMember, { params: { id, memberId }, body: undefined });
    await this.#client.invalidateQueries({ queryKey: campaignKeys.roster(id), refetchType: 'none' });
    await this.#client.invalidateQueries({ queryKey: campaignKeys.detail(id) });
    await this.#client.invalidateQueries({ queryKey: campaignKeys.party(id) });
  }

  /**
   * The GM hands the role to another member. The user is a player after, so their invite list goes and
   * they may detach only their own characters.
   */
  public async transferGm(id: CampaignId, memberId: CampaignMemberId): Promise<void> {
    const roster = await this.#api.call(CampaignContract.transferGm, { params: { id }, body: { memberId } });
    await this.#client.cancelQueries({ queryKey: campaignKeys.roster(id) });
    this.#client.setQueryData(campaignKeys.roster(id), roster);
    this.#client.removeQueries({ queryKey: campaignKeys.invites(id) });
    await this.#client.invalidateQueries({ queryKey: campaignKeys.detail(id) });
    await this.#client.invalidateQueries({ queryKey: campaignKeys.party(id) });
  }

  /** Brings one of the user's characters into the party. */
  public async attachCharacter(id: CampaignId, characterId: CharacterId): Promise<void> {
    const party = await this.#api.call(CampaignContract.attachCharacter, { params: { id }, body: { characterId } });
    await this.#client.cancelQueries({ queryKey: campaignKeys.party(id) });
    this.#client.setQueryData(campaignKeys.party(id), party);
  }

  /**
   * Takes a character out of the party. Its row stays until the party next loads, so the focused button
   * and its tick survive; the picker offers it again now.
   */
  public async detachCharacter(id: CampaignId, characterId: CharacterId): Promise<void> {
    const party = await this.#api.call(CampaignContract.detachCharacter, {
      params: { id, characterId },
      body: undefined,
    });

    await this.#client.cancelQueries({ queryKey: campaignKeys.party(id) });
    this.#client.setQueryData(campaignKeys.party(id), (shown: CampaignParty | undefined) => ({
      characters: shown?.characters ?? party.characters,
      attachable: party.attachable,
    }));
    await this.#client.invalidateQueries({ queryKey: campaignKeys.party(id), refetchType: 'none' });
  }

  /** Enables a pack, and the packs it extends, in the open campaign. */
  public async enablePack(id: CampaignId, packId: EnabledPackId): Promise<void> {
    const packs = await this.#api.call(CampaignContract.enablePack, { params: { id }, body: { packId } });
    await this.#client.cancelQueries({ queryKey: campaignKeys.packs(id) });
    this.#client.setQueryData(campaignKeys.packs(id), packs);
  }

  /**
   * Stops the campaign using a pack. Its row stays until the packs next load, so the focused button and its tick
   * survive; the picker offers the pack again now.
   */
  public async disablePack(id: CampaignId, packId: EnabledPackId): Promise<void> {
    const packs = await this.#api.call(CampaignContract.disablePack, { params: { id, packId }, body: undefined });
    await this.#client.cancelQueries({ queryKey: campaignKeys.packs(id) });
    this.#client.setQueryData(campaignKeys.packs(id), (shown: CampaignPacks | undefined) => ({
      manageable: packs.manageable,
      enabled: shown?.enabled ?? packs.enabled,
      candidates: packs.candidates,
    }));
    await this.#client.invalidateQueries({ queryKey: campaignKeys.packs(id), refetchType: 'none' });
  }

  /** Enables a variant rule in the open campaign. */
  public async enableVariantRule(id: CampaignId, variantId: EnabledVariantRuleId): Promise<void> {
    const rules = await this.#api.call(CampaignContract.enableVariantRule, { params: { id }, body: { variantId } });
    await this.#client.cancelQueries({ queryKey: campaignKeys.variantRules(id) });
    this.#client.setQueryData(campaignKeys.variantRules(id), rules);
  }

  /** Stops the campaign using a variant rule. */
  public async disableVariantRule(id: CampaignId, variantId: EnabledVariantRuleId): Promise<void> {
    const rules = await this.#api.call(CampaignContract.disableVariantRule, {
      params: { id, variantId },
      body: undefined,
    });

    await this.#client.cancelQueries({ queryKey: campaignKeys.variantRules(id) });
    this.#client.setQueryData(campaignKeys.variantRules(id), rules);
  }

  /** The user leaves the campaign; nothing of it is theirs to see after. */
  public async leave(id: CampaignId): Promise<void> {
    await this.#api.call(CampaignContract.leave, { params: { id }, body: undefined });

    for (const key of [
      campaignKeys.detail(id),
      campaignKeys.roster(id),
      campaignKeys.invites(id),
      campaignKeys.party(id),
      campaignKeys.packs(id),
      campaignKeys.variantRules(id),
    ]) {
      this.#client.removeQueries({ queryKey: key });
    }

    await this.#client.invalidateQueries({ queryKey: campaignKeys.list(), refetchType: 'none' });
  }
}
