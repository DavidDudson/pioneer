import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { injectTranslate, LocaleFormat } from '@pioneer/frontier';
import { injectPropertyContext, Picker, PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PickerSort, TableColumn } from '@pioneer/frontier/data';

import { HERITAGE_PICKER_COLUMNS, HERITAGE_PROPERTIES } from '../properties/origin-properties';
import { provideRulesPropertyKinds } from '../properties/rules-property-kinds';
import type { HeritagePickerRow } from './origin-picker-row';
import { originRowDisabled, originRowLabel, originRowValue, shownHeritageRows } from './origin-picker-table';

/**
 * Pick a heritage from a table of its ancestry, what it does and what it grants. Opens inline and starts at the search
 * box. A versatile heritage, which any ancestry can take, says so. The table searches and sorts by name on the rows it
 * is given.
 *
 * ```html
 * <pio-heritage-picker frInlineEditor [rows]="rows()" [(value)]="draft" ariaLabel="Heritage" />
 * ```
 */
@Component({
  selector: 'pio-heritage-picker',
  imports: [Picker],
  templateUrl: './heritage-picker.component.html',
  providers: [provideRulesPropertyKinds()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class HeritagePicker {
  /** Every heritage the slot offers, with the facts of each. */
  public readonly rows = input.required<ReadonlyArray<HeritagePickerRow>>();
  /** The picked heritage's id; undefined until picked. */
  public readonly value = model<string | undefined>(undefined);
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly placeholder = input<string | undefined>(undefined);
  public readonly disabled = input(false);
  /** The content is still loading: the table shows its loading state instead of the empty one. */
  public readonly loading = input(false);
  /** A heritage was picked: save now. */
  public readonly committed = output();
  /** Escape: drop the change. */
  public readonly cancelled = output();

  readonly #format = inject(LocaleFormat);
  readonly #kinds = inject(PROPERTY_KINDS);
  readonly #context = injectPropertyContext();

  protected readonly query = signal('');
  protected readonly sorting = signal<PickerSort | undefined>(undefined);

  /** Changes when the language changes or the messages load, so the headers and labels are read again. */
  readonly #messages = injectTranslate();

  protected readonly columns = computed((): ReadonlyArray<TableColumn<HeritagePickerRow>> => {
    this.#messages();

    return tableFromProperties<HeritagePickerRow>(HERITAGE_PROPERTIES, HERITAGE_PICKER_COLUMNS, {
      kinds: this.#kinds,
      context: this.#context,
    }).build();
  });

  /** The rows whose name holds what was typed, in the order asked for. */
  protected readonly shown = computed(() =>
    shownHeritageRows(this.rows(), this.query(), { sort: this.sorting(), format: this.#format }),
  );

  protected readonly rowValue = originRowValue;
  protected readonly rowLabel = originRowLabel;
  protected readonly rowDisabled = originRowDisabled;
}
