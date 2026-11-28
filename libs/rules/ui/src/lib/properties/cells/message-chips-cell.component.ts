import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { injectTranslate } from '@pioneer/frontier';

import { ChipList } from '../../picker-cells/chip-list/chip-list.component';
import type { Chip } from '../../picker-cells/chip-list/chip-list.component';
import type { MessageLine } from '../message-line';

/**
 * Chips named by a message key and its parameters, translated where they are shown.
 *
 * ```html
 * <pio-message-chips-cell [value]="[{ key: 'rules.originPicker.versatile' }]" />
 * ```
 */
@Component({
  selector: 'pio-message-chips-cell',
  imports: [ChipList],
  templateUrl: './message-chips-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessageChipsCell {
  public readonly value = input.required<ReadonlyArray<MessageLine>>();

  readonly #i18n = inject(TranslocoService);
  /** Changes when the language changes or the messages load, so the words are read again. */
  readonly #messages = injectTranslate();

  protected readonly chips = computed((): ReadonlyArray<Chip> => {
    this.#messages();

    return this.value().map(({ key, params }): Chip => ({ label: this.#i18n.translate(key, params) }));
  });
}
