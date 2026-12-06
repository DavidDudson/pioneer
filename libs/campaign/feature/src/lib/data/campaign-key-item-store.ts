import { computed, inject, Injectable, signal } from '@angular/core';
import { CampaignContract } from '@pioneer/campaign/domain';
import type {
  CampaignId,
  CampaignKeyItems,
  CharacterId,
  CreateKeyItemBody,
  KeyItemId,
  PromoteItemBody,
} from '@pioneer/campaign/domain';
import type { FilterCondition } from '@pioneer/shared/kernel';
import { ApiClient, injectScopedQuery } from '@pioneer/shared/web';
import { QueryClient } from '@tanstack/angular-query-experimental';

import { itemReviewKey } from './campaign-item-review-store';
import { CampaignStore } from './campaign-store';

/** What every cached narrowing of a campaign's key items starts with. */
function keyItemsRoot(id: CampaignId | undefined): ReadonlyArray<unknown> {
  return ['campaigns', 'key-items', id];
}

/** TanStack Query key for a campaign's key items; the filters are part of it, so each narrowing is cached on its own. */
function keyItemsKey(id: CampaignId | undefined, filters: ReadonlyArray<FilterCondition> = []): ReadonlyArray<unknown> {
  return [...keyItemsRoot(id), filters];
}

/**
 * The key items of the open campaign, cached by TanStack Query apart from the campaign: giving one never changes the
 * campaign's version. Every member reads them; the GM creates them, gives, moves and takes them back, and archives them
 * (ADR-0064). The list is narrowed on the server by `filters`, which the page sets from its link. The campaign answers a
 * change with all its key items, so a change refreshes the list shown rather than replacing it.
 */
@Injectable()
export class CampaignKeyItemStore {
  readonly #api = inject(ApiClient);
  readonly #client = inject(QueryClient);
  readonly #campaigns = inject(CampaignStore);
  /** What the list is narrowed by, as the server reads it. */
  public readonly filters = signal<ReadonlyArray<FilterCondition>>([]);
  readonly #items = injectScopedQuery<CampaignId, CampaignKeyItems>({
    id: computed(() => this.#campaigns.selected.data()?.id),
    key: (id) => keyItemsKey(id, this.filters()),
    narrows: keyItemsRoot,
    fetch: async (id) =>
      this.#api.call(CampaignContract.keyItems, {
        params: { id },
        query: { filters: [...this.filters()] },
        body: undefined,
      }),
    missingMessage: 'No campaign selected',
  });

  /** The open campaign's key items and who holds them. */
  public readonly keyItems = this.#items.query;

  /** Creates a key item, held by the party stash. */
  public async create(body: CreateKeyItemBody): Promise<void> {
    const id = this.#items.openId();
    await this.#api.call(CampaignContract.createKeyItem, { params: { id }, body });
    await this.#refresh(id);
  }

  /**
   * Turns a flagged item into a key item held by its character. The item is flagged no more, so the review list is
   * read again.
   */
  public async promote(body: PromoteItemBody): Promise<void> {
    const id = this.#items.openId();
    await this.#api.call(CampaignContract.promoteKeyItem, { params: { id }, body });
    await Promise.all([this.#refresh(id), this.#client.invalidateQueries({ queryKey: itemReviewKey(id) })]);
  }

  /** Gives the key item to a character in the party, or moves it from the one holding it. */
  public async give(keyItemId: KeyItemId, characterId: CharacterId): Promise<void> {
    const id = this.#items.openId();
    const params = { id, keyItemId };
    await this.#api.call(CampaignContract.giveKeyItem, { params, body: { characterId } });
    await this.#refresh(id);
  }

  /** Takes the key item back to the party stash. */
  public async takeBack(keyItemId: KeyItemId): Promise<void> {
    const id = this.#items.openId();
    const params = { id, keyItemId };
    await this.#api.call(CampaignContract.takeBackKeyItem, { params, body: undefined });
    await this.#refresh(id);
  }

  /** Archives the key item, which takes the holder's line with it. */
  public async archive(keyItemId: KeyItemId): Promise<void> {
    const id = this.#items.openId();
    const params = { id, keyItemId };
    await this.#api.call(CampaignContract.archiveKeyItem, { params, body: undefined });
    await this.#refresh(id);
  }

  /** Reads the key items again under every filter, as a change moves them between the narrowings. */
  async #refresh(id: CampaignId): Promise<void> {
    await this.#client.invalidateQueries({ queryKey: keyItemsRoot(id) });
  }
}
