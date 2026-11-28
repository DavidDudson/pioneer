import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { BadgeTone, injectTranslate } from '@pioneer/frontier';
import { Rarity } from '@pioneer/rules/sdk';

import { ChipList, RARITY_TONES } from '../../picker-cells/chip-list/chip-list.component';
import type { Chip } from '../../picker-cells/chip-list/chip-list.component';
import { SLOT_RARITY_MESSAGES, SlotPickerMessage } from '../../slot-picker/slot-picker-messages';
import type { SlotPickerFacts } from '../../slot-picker/slot-picker-row';

const warning = (label: string): Chip => ({ label, tone: BadgeTone.Warning });

/** What the slot traits cell reads: the facts of the entry behind an option, none for an option no entry stands behind. */
export interface SlotTraitsEntity {
  readonly facts: SlotPickerFacts | undefined;
}

/**
 * The traits of a slot option, a legacy or unsupported entry's flags first, then a rarity above common toned by it.
 *
 * ```html
 * <pio-slot-traits-cell [entity]="option" />
 * ```
 */
@Component({
  selector: 'pio-slot-traits-cell',
  imports: [ChipList],
  templateUrl: './slot-traits-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SlotTraitsCell {
  public readonly entity = input.required<SlotTraitsEntity>();

  readonly #i18n = inject(TranslocoService);
  /** Changes when the language changes or the messages load, so the flags and rarity are read again. */
  readonly #messages = injectTranslate();

  protected readonly chips = computed((): ReadonlyArray<Chip> => {
    this.#messages();
    const { facts } = this.entity();

    if (facts === undefined) {
      return [];
    }

    const flags: ReadonlyArray<Chip> = [
      ...(facts.legacy === true ? [warning(this.#i18n.translate(SlotPickerMessage.Legacy))] : []),
      ...(facts.replacedBy ?? []).map((name) => warning(this.#i18n.translate(SlotPickerMessage.ReplacedBy, { name }))),
      ...(facts.unsupported === true ? [warning(this.#i18n.translate(SlotPickerMessage.Unsupported))] : []),
    ];

    if (facts.rarity === Rarity.Common) {
      return [...flags, ...facts.traits];
    }

    return [
      ...flags,
      { label: this.#i18n.translate(SLOT_RARITY_MESSAGES[facts.rarity]), tone: RARITY_TONES[facts.rarity] },
      ...facts.traits,
    ];
  });
}
