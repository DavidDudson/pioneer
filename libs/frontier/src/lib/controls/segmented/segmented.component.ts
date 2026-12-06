import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { cva } from 'class-variance-authority';

import { Button, ButtonVariant } from '../../actions/button/button.component';
import type { ButtonSize } from '../../actions/button/button.component';
import { RovingFocusItem } from '../../focus/roving-focus-item.directive';
import { RovingFocus } from '../../focus/roving-focus.directive';
import { Icon } from '../../icon/icon.component';
import { Size } from '../../tokens';
import { Control } from '../control';
import type { SelectOption } from '../select/select.component';

const trackVariants = cva('grid auto-cols-fr grid-flow-col gap-3xs border border-line-default bg-surface-base p-3xs', {
  variants: { invalid: { true: 'border-danger-line', false: '' } },
});

/**
 * Single-select, preferred for two or three options: every option visible as one equal-width button in a
 * track, the chosen one filled with the accent. A pick sets `value` and fires `committed`; pressing
 * the chosen option again does nothing. In a form put it in `fr-field`. Past three options
 * the row gets cramped on a phone; prefer `fr-picker` there. An option with an `icon` is an icon-only button named
 * by its label. The group is a radio group and one Tab stop (the chosen
 * option); arrow keys, Home and End move between options without picking one.
 *
 * ```html
 * <fr-segmented [options]="units" [(value)]="unit" ariaLabel="Distance unit" />
 * ```
 */
@Component({
  selector: 'fr-segmented',
  imports: [Button, Icon, RovingFocus, RovingFocusItem],
  templateUrl: './segmented.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Segmented<TValue extends string> extends Control implements FormValueControl<TValue | undefined> {
  public readonly value = model<TValue | undefined>(undefined);
  public readonly options = input.required<ReadonlyArray<SelectOption<TValue>>>();
  /** The size of every option's button; `sm` or `xs` for a control in a menu. */
  public readonly size = input<ButtonSize>(Size.Md);

  protected readonly variant = ButtonVariant.Segment;
  protected readonly radio = 'radio';
  protected readonly trackClasses = computed(() => trackVariants({ invalid: this.ariaInvalid() }));

  protected choose(value: TValue): void {
    if (value === this.value()) {
      return;
    }

    this.value.set(value);
    this.committed.emit();
  }
}
