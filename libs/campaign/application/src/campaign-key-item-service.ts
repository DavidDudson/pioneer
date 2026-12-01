import { KeyItemId, KeyItemNotes, promotedKeyItemId, ReviewedName, sameLine } from '@pioneer/campaign/domain';
import type {
  Campaign,
  CampaignId,
  CampaignKeyItem,
  CampaignKeyItems,
  CharacterId,
  CreateKeyItemBody,
  GiveKeyItemBody,
  KeyItemView,
  PromoteItemBody,
} from '@pioneer/campaign/domain';
import { ConflictError, ForbiddenError, message, newId, NotFoundError } from '@pioneer/shared/kernel';
import type { Clock, FilterCondition, UserId } from '@pioneer/shared/kernel';

import type { CampaignKeyItemRepository } from './campaign-key-item-repository';
import type { CampaignPartyRepository } from './campaign-party-repository';
import { mayManageKeyItems, mayViewCampaign } from './campaign-policy';
import type { CampaignRepository } from './campaign-repository';
import type { CharacterDirectory } from './character-directory';
import type { FlaggedItems } from './flagged-items';
import type { KeyItemHolders, LineToPromote } from './key-item-holders';
import { KeyItemMessage } from './key-item-message';

/** A key item of a campaign, as a route names it. */
export interface KeyItemRef {
  readonly id: CampaignId;
  readonly keyItemId: KeyItemId;
}

/** The ports `CampaignKeyItemService` works through. */
export interface CampaignKeyItemPorts {
  readonly campaigns: CampaignRepository;
  readonly keyItems: CampaignKeyItemRepository;
  readonly party: CampaignPartyRepository;
  readonly characters: CharacterDirectory;
  readonly holders: KeyItemHolders;
  readonly flagged: FlaggedItems;
}

/**
 * The key items of a campaign (ADR-0064): named, story-significant items the GM gives to characters. A key item is
 * campaign data; its holder's inventory line only links back to it, so the GM giving, moving or taking one back writes
 * that line through `KeyItemHolders`. Every member reads them, the GM alone changes them, and a key item is archived,
 * never deleted. Framework-free, like `CampaignItemApprovalService`.
 */
export class CampaignKeyItemService {
  readonly #campaigns: CampaignRepository;
  readonly #keyItems: CampaignKeyItemRepository;
  readonly #party: CampaignPartyRepository;
  readonly #characters: CharacterDirectory;
  readonly #holders: KeyItemHolders;
  readonly #flagged: FlaggedItems;
  readonly #clock: Clock;

  public constructor({ campaigns, keyItems, party, characters, holders, flagged }: CampaignKeyItemPorts, clock: Clock) {
    this.#campaigns = campaigns;
    this.#keyItems = keyItems;
    this.#party = party;
    this.#characters = characters;
    this.#holders = holders;
    this.#flagged = flagged;
    this.#clock = clock;
  }

  /** The campaign's key items and who holds them, narrowed by `filters`. Not a member: 404. */
  public async list(
    actor: UserId,
    id: CampaignId,
    filters: ReadonlyArray<FilterCondition> = [],
  ): Promise<CampaignKeyItems> {
    return this.#view(actor, await this.#viewed(actor, id), filters);
  }

  /** The GM creates a key item, held by the party stash. A player is refused with a 403. */
  public async create(actor: UserId, id: CampaignId, body: CreateKeyItemBody): Promise<CampaignKeyItems> {
    const campaign = await this.#managed(actor, id);
    await this.#keyItems.insert(actor, id, {
      id: KeyItemId.parse(newId()),
      ...body,
      holder: undefined,
      createdAt: this.#clock.now(),
    });

    return this.#view(actor, campaign);
  }

  /**
   * The GM turns a flagged item into a key item held by its character: the key item copies the base item, runes and
   * name, and the line becomes linked to it, so it is flagged no more. A player is refused with a 403. A line that is
   * gone, or no longer breaks that rule (the review list was stale), is a 404; one that is another key item's a 409.
   * The key item's id is derived from the line and the key item is created before the line is linked, so trying
   * again after a failure part-way finishes the job and cannot make a second key item.
   */
  public async promote(actor: UserId, id: CampaignId, target: PromoteItemBody): Promise<CampaignKeyItems> {
    const campaign = await this.#managed(actor, id);
    const keyItem = promotedKeyItemId(id, target);
    const line = await this.#promotable(target, keyItem);
    const items = await this.#keyItems.listForCampaign(id);

    if (!items.some((each) => each.id === keyItem)) {
      await this.#flaggedLine(id, target);
      await this.#keyItems.insert(actor, id, this.#promoted(keyItem, target.character, line));
    }

    await this.#holders.link(actor, target.character, { item: target.item, keyItem });

    return this.#view(actor, campaign);
  }

  /** What the character's line is, when it can become `keyItem`: a missing line is a 404, another key item's a 409. */
  async #promotable(target: PromoteItemBody, keyItem: KeyItemId): Promise<LineToPromote> {
    const line = await this.#holders.describe(target.character, target.item);

    if (line === undefined) {
      throw new NotFoundError('InventoryItem', target.item);
    }

    if (line.keyItem !== undefined && line.keyItem !== keyItem) {
      throw new ConflictError(
        `Inventory item ${target.item} is already a key item`,
        message(KeyItemMessage.AlreadyKeyItem),
      );
    }

    return line;
  }

  /** The key item a line becomes: what it copies, held by the character it is the line of. */
  #promoted(id: KeyItemId, holder: CharacterId, { name, base, runes }: LineToPromote): CampaignKeyItem {
    return { id, name, base, runes, notes: KeyItemNotes.parse(''), holder, createdAt: this.#clock.now() };
  }

  /** The flagged item the GM means; one that is not flagged any more is a 404. */
  async #flaggedLine(id: CampaignId, target: PromoteItemBody): Promise<void> {
    const items = await this.#flagged.of(id);

    if (!items.some((each) => sameLine(each, target))) {
      throw new NotFoundError('FlaggedItem', target.item);
    }
  }

  /**
   * The GM gives the key item to a character in the party, or moves it from the one holding it. A key item the
   * campaign has not, or a character outside the party, is a 404. The old holder's line goes before the new one's
   * arrives, so a failed move can be tried again.
   */
  public async give(actor: UserId, ref: KeyItemRef, body: GiveKeyItemBody): Promise<CampaignKeyItems> {
    const { id, keyItemId: keyItem } = ref;
    const campaign = await this.#managed(actor, id);
    const found = await this.#found(id, keyItem);
    const party = await this.#party.listForCampaign(id);

    if (!party.some((each) => each.characterId === body.characterId)) {
      throw new NotFoundError('Character', body.characterId);
    }

    if (found.holder !== body.characterId) {
      await this.#release(actor, found);
      await this.#holders.give(actor, body.characterId, found);
      await this.#keyItems.setHolder(actor, id, { id: keyItem, holder: body.characterId });
    }

    return this.#view(actor, campaign);
  }

  /** The GM takes the key item back to the party stash; one already there is no change. */
  public async takeBack(actor: UserId, ref: KeyItemRef): Promise<CampaignKeyItems> {
    const { id, keyItemId: keyItem } = ref;
    const campaign = await this.#managed(actor, id);
    const found = await this.#found(id, keyItem);
    await this.#release(actor, found);
    await this.#keyItems.setHolder(actor, id, { id: keyItem, holder: undefined });

    return this.#view(actor, campaign);
  }

  /** The GM archives the key item, which takes the holder's line with it; one already archived is no change. */
  public async archive(actor: UserId, ref: KeyItemRef): Promise<CampaignKeyItems> {
    const { id, keyItemId: keyItem } = ref;
    const campaign = await this.#managed(actor, id);
    const items = await this.#keyItems.listForCampaign(id);
    const found = items.find((each) => each.id === keyItem);

    if (found !== undefined) {
      await this.#release(actor, found);
      await this.#keyItems.archive(actor, id, { id: keyItem, at: this.#clock.now() });
    }

    return this.#view(actor, campaign);
  }

  /** Takes the key item's line from its holder, when it has one. */
  async #release(actor: UserId, keyItem: CampaignKeyItem): Promise<void> {
    if (keyItem.holder !== undefined) {
      await this.#holders.takeBack(actor, keyItem.holder, keyItem);
    }
  }

  async #found(id: CampaignId, keyItem: KeyItemId): Promise<CampaignKeyItem> {
    const items = await this.#keyItems.listForCampaign(id);
    const found = items.find((each) => each.id === keyItem);

    if (found === undefined) {
      throw new NotFoundError('KeyItem', keyItem);
    }

    return found;
  }

  /** One of the actor's campaigns. One they are not in is a 404, the same as a missing one (ADR-0007). */
  async #viewed(actor: UserId, id: CampaignId): Promise<Campaign> {
    const campaign = await this.#campaigns.findById(id);

    if (campaign === undefined || !mayViewCampaign(actor, campaign)) {
      throw new NotFoundError('Campaign', id);
    }

    return campaign;
  }

  /** A campaign the actor runs. One they only play in is a 403. */
  async #managed(actor: UserId, id: CampaignId): Promise<Campaign> {
    const campaign = await this.#viewed(actor, id);

    if (!mayManageKeyItems(actor, campaign)) {
      throw new ForbiddenError(`Only the GM manages the key items of campaign ${id}`);
    }

    return campaign;
  }

  async #view(
    actor: UserId,
    campaign: Campaign,
    filters: ReadonlyArray<FilterCondition> = [],
  ): Promise<CampaignKeyItems> {
    const items = await this.#keyItems.listForCampaign(campaign.id, filters);
    const holders = items.flatMap((each): Array<CharacterId> => (each.holder === undefined ? [] : [each.holder]));
    const named = await this.#characters.byIds(holders);

    const keyItems = items.map(({ id, name, base, runes, notes, holder }): KeyItemView => ({
      id,
      name,
      base,
      runes,
      notes,
      holder,
      holderName: holder === undefined ? undefined : ReviewedName.optional().parse(named.get(holder)?.name),
      holderOwned: holder !== undefined && named.get(holder)?.ownerId === actor,
    }));

    return { manageable: mayManageKeyItems(actor, campaign), keyItems };
  }
}
