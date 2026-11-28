import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { cva } from 'class-variance-authority';

import { Button, ButtonVariant } from '../../actions/button/button.component';
import { Text } from '../../text/text/text.component';
import { Size } from '../../tokens';
import { Segmented } from '../segmented/segmented.component';
import { OPERATOR_LABELS, operatorsFor, withOperator } from './filter-bar.types';
import type { FilterCondition, FilterField, FilterOperator, FilterSearch } from './filter-bar.types';
import { FilterValues } from './filter-values.component';

const rowClasses = cva('flex flex-col gap-xs border-b border-line-subtle pb-sm')();
const headerClasses = cva('flex items-center justify-between gap-sm')();

/**
 * One filter in the phone Filters drawer: its property, an operator switch and the value editor, all in place. Every
 * change fires `changed` with the whole filter; there is no Apply. Part of `fr-filter-bar`.
 */
@Component({
  selector: 'fr-filter-drawer-row',
  imports: [Button, FilterValues, Segmented, Text, TranslocoPipe],
  templateUrl: './filter-drawer-row.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', class: 'block', '[attr.aria-label]': 'field().label' },
})
export class FilterDrawerRow {
  public readonly field = input.required<FilterField>();
  public readonly condition = input.required<FilterCondition>();
  public readonly changed = output<FilterCondition>();
  public readonly removed = output();
  /** A person typed in the option search of a long `set` field. */
  public readonly searched = output<FilterSearch>();
  /** A long `set` field was scrolled near its end. */
  public readonly moreRequested = output<string>();

  protected readonly rowClasses = rowClasses;
  protected readonly headerClasses = headerClasses;
  protected readonly ButtonVariant = ButtonVariant;
  protected readonly Size = Size;
  readonly #transloco = inject(TranslocoService);
  /** Any translation event, so the operator names built in a `computed` stay current. */
  readonly #translations = toSignal(this.#transloco.events$);
  protected readonly operatorOptions = computed(() => {
    this.#translations();

    return operatorsFor(this.field().kind).map((operator) => ({
      value: operator,
      label: this.#transloco.translate(OPERATOR_LABELS[operator]),
    }));
  });

  protected setOperator(operator: FilterOperator | undefined): void {
    if (operator !== undefined) {
      this.changed.emit(withOperator(this.condition(), operator));
    }
  }

  protected setValues(values: ReadonlyArray<string>): void {
    this.changed.emit({ ...this.condition(), values });
  }

  protected search(query: string): void {
    this.searched.emit({ field: this.field().id, query });
  }
}
