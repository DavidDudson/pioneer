import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { LocaleFormat, Text } from '@pioneer/frontier';
import { BulkWeight } from '@pioneer/rules/sdk';
import type { Bulk } from '@pioneer/rules/sdk';

import { BULK_WEIGHT_MESSAGES, InventoryMessage } from '../../inventory/inventory-messages';
import { PickerCellMessage } from '../picker-cell-messages';

interface ShownBulk {
  readonly key: string;
  readonly params: Readonly<Record<string, string>>;
}

/**
 * An item's Bulk as the rules print it: a number, "L" for light, "—" for negligible. No Bulk shows a dash.
 *
 * ```html
 * <pio-bulk-cell [value]="item.bulk" />
 * ```
 */
@Component({
  selector: 'pio-bulk-cell',
  imports: [Text, TranslocoPipe],
  templateUrl: './bulk-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulkCell {
  /** Undefined for a kit, whose Bulk is its contents'. */
  public readonly value = input.required<Bulk | undefined>();

  readonly #format = inject(LocaleFormat);

  protected readonly shown = computed((): ShownBulk => {
    const bulk = this.value();

    if (bulk === undefined) {
      return { key: PickerCellMessage.None, params: {} };
    }

    return bulk === BulkWeight.Negligible || bulk === BulkWeight.Light
      ? { key: BULK_WEIGHT_MESSAGES[bulk], params: {} }
      : { key: InventoryMessage.BulkCount, params: { count: this.#format.number(bulk) } };
  });
}
