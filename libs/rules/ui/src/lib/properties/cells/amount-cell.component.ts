import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { injectTranslate, LocaleFormat } from '@pioneer/frontier';

import { ChipList } from '../../picker-cells/chip-list/chip-list.component';
import type { Chip } from '../../picker-cells/chip-list/chip-list.component';
import type { Amount } from '../message-line';

/**
 * A number with its unit as a chip: "20 HP", "25 ft".
 *
 * ```html
 * <pio-amount-cell [value]="{ key: 'rules.originPicker.speedValue', value: 25 }" />
 * ```
 */
@Component({
  selector: 'pio-amount-cell',
  imports: [ChipList],
  templateUrl: './amount-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AmountCell {
  public readonly value = input.required<Amount>();

  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  /** Changes when the language changes or the messages load, so the unit is read again. */
  readonly #messages = injectTranslate();

  protected readonly chips = computed((): ReadonlyArray<Chip> => {
    this.#messages();
    const { key, value } = this.value();

    return [{ label: this.#i18n.translate(key, { value: this.#format.number(value) }) }];
  });
}
