import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { InlineEditor, InlineField, Stack, Text } from '@pioneer/frontier';
import { SPELL_PICKER_COLUMNS, SPELL_PROPERTIES, TablePicker } from '@pioneer/rules/ui';

import {
  SheetSlotFilterPanel,
  SPELL_FILTER_MESSAGES,
} from '../sheet-slot-filter-panel/sheet-slot-filter-panel.component';
import type { PreparedField } from '../sheet-spell-picks';

/**
 * One prepared or repertoire slot: an inline pick searching the spells it takes, and the server's reason when its pick counts for nothing. A slot a bloodline or mystery fills (ADR-0062) is its
 * spell as read-only text, since it takes no pick.
 */
@Component({
  selector: 'pio-sheet-prepared-slot',
  imports: [InlineEditor, InlineField, SheetSlotFilterPanel, Stack, TablePicker, Text, TranslocoPipe],
  templateUrl: './sheet-prepared-slot.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetPreparedSlot {
  protected readonly properties = SPELL_PROPERTIES;
  protected readonly columns = SPELL_PICKER_COLUMNS;
  public readonly slot = input.required<PreparedField>();
  protected readonly filterMessages = SPELL_FILTER_MESSAGES;
}
