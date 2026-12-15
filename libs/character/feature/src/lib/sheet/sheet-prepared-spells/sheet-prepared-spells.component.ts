import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import type { PickedPreparation } from '@pioneer/character/domain';
import { Heading, List, ListItem, Stack, Text } from '@pioneer/frontier';
import { SpellPreparation } from '@pioneer/rules/rule-elements';
import { TRADITION_MESSAGES } from '@pioneer/rules/ui';

import type { PreparedEntryFields } from '../sheet-spell-picks';
import { SheetPreparedSlot } from './sheet-prepared-slot.component';

/** Each kind of entry's heading: its prepared spells, or its spell repertoire. */
export const PREPARED_HEADINGS: Readonly<Record<PickedPreparation, string>> = {
  [SpellPreparation.Prepared]: 'character.sheet.prepared.heading',
  [SpellPreparation.Spontaneous]: 'character.sheet.repertoire.heading',
};

/**
 * The spell pickers on the sheet (#478): for each prepared entry, its cantrips and slots rank by rank, then its pools'
 * (#581), each an inline pick searching the spells it takes; for each spontaneous entry, its repertoire the same way,
 * each rank's signature spell after its spells, the rank's note saying where the signature spell is cast (#479). A pick
 * the slot no longer takes says why, under it and in what its edit button reads out; a pool whose slots wait on a
 * choice (a divine font's font) says so, and so does a signature slot whose rank's repertoire is still empty. Nothing
 * for a character with no prepared or spontaneous entry.
 */
@Component({
  selector: 'pio-sheet-prepared-spells',
  imports: [Heading, List, ListItem, SheetPreparedSlot, Stack, Text, TranslocoPipe],
  templateUrl: './sheet-prepared-spells.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetPreparedSpells {
  public readonly entries = input.required<ReadonlyArray<PreparedEntryFields>>();

  protected readonly traditions = TRADITION_MESSAGES;
  protected readonly headings = PREPARED_HEADINGS;
}
