import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import type { PendingTransfers } from '@pioneer/campaign/domain';
import {
  Alert,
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
} from '@pioneer/frontier';
import { HandHeart } from 'lucide';

import { CampaignTransferStore } from '../../data/campaign-transfer-store';
import { CampaignTransferRow } from '../campaign-transfer-row/campaign-transfer-row.component';

/** Skeleton rows shown while the offers load. */
const PLACEHOLDERS = ['first', 'second'] as const;

/** How many of the offers wait for the viewer to accept or decline them. */
function incomingCount(transfers: PendingTransfers): number {
  return transfers.filter((transfer) => transfer.asRecipient).length;
}

/**
 * The pending offers, of items and of coins, that involve the viewer's characters (ADR-0064): the ones to answer, with accept and decline,
 * and the ones made, with withdraw. A line says how many wait for an answer, which screen readers announce when it
 * changes. The list is read again after each answer and when the window is focused again (ADR-0018 has no stream).
 */
@Component({
  selector: 'pio-campaign-transfers',
  imports: [
    Alert,
    AsyncData,
    AsyncPending,
    AsyncRegion,
    CampaignTransferRow,
    Card,
    CardContent,
    EmptyState,
    EmptyStateMedia,
    EmptyStateTitle,
    List,
    Skeleton,
    Stack,
    TranslocoPipe,
  ],
  templateUrl: './campaign-transfers.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignTransfersPanel {
  protected readonly store = inject(CampaignTransferStore);

  protected readonly placeholders = PLACEHOLDERS;
  protected readonly emptyIcon = HandHeart;

  protected readonly incoming = incomingCount;
}
