import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  AsyncData,
  AsyncPending,
  AsyncRegion,
  Card,
  CardContent,
  EmptyState,
  EmptyStateMedia,
  EmptyStateTitle,
  List,
  Skeleton,
  Stack,
  Text,
} from '@pioneer/frontier';
import type { FilterField } from '@pioneer/frontier';
import { FilterBar, injectTableView } from '@pioneer/frontier/data';
import { KeyRound } from 'lucide';

import { CampaignKeyItemStore } from '../../data/campaign-key-item-store';
import { CampaignStore } from '../../data/campaign-store';
import { holderField, KEY_ITEM_FILTER_CODEC, readableFilters, wireFilters } from '../../data/key-item-filters';
import { CampaignKeyItemForm } from '../campaign-key-item-form/campaign-key-item-form.component';
import { CampaignKeyItemRow } from '../campaign-key-item-row/campaign-key-item-row.component';

/** Skeleton rows shown while the key items load. */
const PLACEHOLDERS = ['first', 'second'] as const;

/**
 * The key items of the open campaign (ADR-0064): named, story-significant items such as Caliburn that the GM gives to
 * characters. Every member sees them and who holds them; the GM alone creates them, and gives, moves, takes back and
 * archives them. A key item may break the table limits and is never flagged. The list is narrowed on the server by the
 * filter bar, whose chips live in the link (`f`): a holder is a character of the party, and `is empty` is the party stash.
 */
@Component({
  selector: 'pio-campaign-key-items',
  imports: [
    AsyncData,
    AsyncPending,
    AsyncRegion,
    CampaignKeyItemForm,
    CampaignKeyItemRow,
    Card,
    CardContent,
    EmptyState,
    EmptyStateMedia,
    EmptyStateTitle,
    FilterBar,
    List,
    Skeleton,
    Stack,
    Text,
    TranslocoPipe,
  ],
  templateUrl: './campaign-key-items.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignKeyItemsPanel {
  protected readonly store = inject(CampaignKeyItemStore);
  readonly #campaigns = inject(CampaignStore);
  readonly #i18n = inject(TranslocoService);

  protected readonly placeholders = PLACEHOLDERS;
  protected readonly emptyIcon = KeyRound;
  /** The filters in the link (`f`); there are no columns to sort or hide. */
  protected readonly view = injectTableView({
    schema: () => ({ columns: [] }),
    facets: KEY_ITEM_FILTER_CODEC,
  });
  /** The chips in the bar and asked of the server: those the server can read. */
  protected readonly filters = computed(() => readableFilters(this.view.filters()));
  /** What the list can be narrowed by: the characters of the party hold key items. */
  protected readonly fields = computed((): ReadonlyArray<FilterField> => [
    holderField(
      this.#i18n.translate('campaign.keyItems.filter.holder'),
      this.#campaigns.party.data()?.characters ?? [],
    ),
  ]);

  public constructor() {
    this.store.filters.set(wireFilters(this.filters()));
    effect(() => {
      this.store.filters.set(wireFilters(this.filters()));
    });
  }
}
