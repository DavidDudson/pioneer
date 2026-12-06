import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { RowData } from '@tanstack/angular-table';

import { Skeleton } from '../../../feedback/skeleton/skeleton.component';
import { Surface } from '../../../layout/surface/surface.component';
import { ListItem } from '../../../list/list-item/list-item.component';
import { List } from '../../../list/list/list.component';
import { SKELETON_ROWS, TableBody } from '../table-body';
import { TableNotice } from '../table-notice/table-notice.component';
import type { RowCard } from './table-card';
import { TableCardRow } from './table-card.component';

/**
 * The rows of an `fr-table` below its `md` container size, one `fr-table-card` each. The cells are the table's own,
 * so a card shows what the grid would. The table gives it the rows, and what to show while they load or when there
 * are none.
 */
@Component({
  selector: 'fr-table-cards',
  imports: [List, ListItem, Skeleton, Surface, TableCardRow, TableNotice],
  templateUrl: './table-cards.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', role: 'group', '[attr.aria-label]': 'caption()', '[attr.aria-busy]': 'busy()' },
})
export class TableCards<TData extends RowData> {
  public readonly cards = input.required<ReadonlyArray<RowCard<TData>>>();
  public readonly body = input.required<TableBody>();
  /** The accessible name of the group, the table's caption. */
  public readonly caption = input.required<string>();
  public readonly filtered = input(false);
  public readonly retried = output();
  public readonly cleared = output();

  protected readonly TableBody = TableBody;
  protected readonly skeletonRows = SKELETON_ROWS;
  protected readonly busy = computed(() => (this.body() === TableBody.Loading ? 'true' : undefined));
}
