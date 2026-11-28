import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LocaleFormat } from '@pioneer/frontier';

import { ChipList } from '../../picker-cells/chip-list/chip-list.component';
import type { Chip } from '../../picker-cells/chip-list/chip-list.component';

/** A modifier with its sign: +3, 0, -1. */
export const SIGN_EXCEPT_ZERO: Intl.NumberFormatOptions = { signDisplay: 'exceptZero' };

/**
 * A modifier or penalty with its sign as a chip: +3, 0, -1. Nothing shows no chip.
 *
 * ```html
 * <pio-modifier-cell [value]="3" />
 * ```
 */
@Component({
  selector: 'pio-modifier-cell',
  imports: [ChipList],
  templateUrl: './modifier-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModifierCell {
  public readonly value = input.required<number | undefined>();

  readonly #format = inject(LocaleFormat);

  protected readonly chips = computed((): ReadonlyArray<Chip> => {
    const modifier = this.value();

    return modifier === undefined ? [] : [{ label: this.#format.number(modifier, SIGN_EXCEPT_ZERO) }];
  });
}
