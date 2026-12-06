import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { CampaignRole } from '@pioneer/campaign/domain';
import type { CampaignId, CharacterId, PartyCharacter } from '@pioneer/campaign/domain';
import {
  AsyncButton,
  AsyncData,
  AsyncPending,
  AsyncRegion,
  Badge,
  Card,
  CardContent,
  EmptyState,
  EmptyStateMedia,
  EmptyStateTitle,
  ItemActions,
  ItemContent,
  ItemMedia,
  Link,
  List,
  ListItem,
  Skeleton,
  Stack,
} from '@pioneer/frontier';
import { Users } from 'lucide';

import { CampaignStore } from '../../data/campaign-store';
import { CampaignAttachPicker } from '../campaign-attach-picker/campaign-attach-picker.component';
import { CampaignGmAvatar } from '../campaign-gm-avatar/campaign-gm-avatar.component';
import { CampaignPartyAvatar } from '../campaign-party-avatar/campaign-party-avatar.component';
import { CampaignPartyOffers } from '../campaign-party-offers/campaign-party-offers.component';

/** Skeleton rows shown while the party loads. */
const PLACEHOLDERS = ['first', 'second'] as const;

/**
 * The characters players have brought into the open campaign, and a picker of the user's own
 * characters to bring one in. A character's owner or the GM detaches it; the owner can bring it
 * back, so detaching acts on the first press.
 */
@Component({
  selector: 'pio-campaign-party',
  imports: [
    AsyncButton,
    AsyncData,
    AsyncPending,
    AsyncRegion,
    Badge,
    CampaignAttachPicker,
    CampaignGmAvatar,
    CampaignPartyAvatar,
    CampaignPartyOffers,
    Card,
    CardContent,
    EmptyState,
    EmptyStateMedia,
    EmptyStateTitle,
    ItemActions,
    ItemContent,
    ItemMedia,
    Link,
    List,
    ListItem,
    Skeleton,
    Stack,
    TranslocoPipe,
  ],
  templateUrl: './campaign-party.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignPartyPanel {
  protected readonly store = inject(CampaignStore);
  readonly #i18n = inject(TranslocoService);
  /** One detach action per character, so each button keeps the same action across renders. */
  readonly #detaches = new Map<CharacterId, () => Promise<void>>();

  /** The GM's name from the roster, once it has loaded. */
  protected readonly gmName = computed(
    () => this.store.roster.data()?.members.find((member) => member.role === CampaignRole.Gm)?.displayName,
  );

  protected readonly placeholders = PLACEHOLDERS;
  protected readonly emptyIcon = Users;
  /**
   * Characters detached since the party loaded. Their rows stay, marked, until it next loads, so the
   * focused Detach button and its tick survive; detaching again is harmless.
   */
  protected readonly detached = signal<ReadonlySet<CharacterId>>(new Set());

  protected readonly describeDetachError = (): string => this.#i18n.translate('campaign.party.detachFailed');

  /** A character brought back into the party is no longer detached. */
  protected rejoined(characterId: CharacterId): void {
    this.detached.update((detached) => new Set([...detached].filter((id) => id !== characterId)));
  }

  protected detach(character: PartyCharacter): () => Promise<void> {
    const existing = this.#detaches.get(character.characterId);

    if (existing !== undefined) {
      return existing;
    }

    const action = async (): Promise<void> => {
      await this.store.detachCharacter(this.#campaignId(), character.characterId);
      this.detached.update((detached) => new Set([...detached, character.characterId]));
    };

    this.#detaches.set(character.characterId, action);

    return action;
  }

  #campaignId(): CampaignId {
    const campaign = this.store.selected.data();

    if (campaign === undefined) {
      throw new Error('No campaign loaded');
    }

    return campaign.id;
  }
}
