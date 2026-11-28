import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { injectTranslate, LocaleFormat } from '@pioneer/frontier';
import { injectPropertyContext, Picker, PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PickerSort, TableColumn } from '@pioneer/frontier/data';

import { BACKGROUND_PICKER_COLUMNS, BACKGROUND_PROPERTIES } from '../properties/origin-properties';
import { provideRulesPropertyKinds } from '../properties/rules-property-kinds';
import type { BackgroundPickerRow } from './origin-picker-row';
import { originRowDisabled, originRowLabel, originRowValue, shownBackgroundRows } from './origin-picker-table';

/**
 * Pick a background from a table of the attribute boosts it gives, the skill and Lore it trains and the feat it grants.
 * Opens inline and starts at the search box. The table searches and sorts by name on the rows it is given.
 *
 * ```html
 * <pio-background-picker frInlineEditor [rows]="rows()" [(value)]="draft" ariaLabel="Background" />
 * ```
 */
@Component({
  selector: 'pio-background-picker',
  imports: [Picker],
  templateUrl: './background-picker.component.html',
  providers: [provideRulesPropertyKinds()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class BackgroundPicker {
  /** Every background the slot offers, with the facts of each. */
  public readonly rows = input.required<ReadonlyArray<BackgroundPickerRow>>();
  /** The picked background's id; undefined until picked. */
  public readonly value = model<string | undefined>(undefined);
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly placeholder = input<string | undefined>(undefined);
  public readonly disabled = input(false);
  /** The content is still loading: the table shows its loading state instead of the empty one. */
  public readonly loading = input(false);
  /** A background was picked: save now. */
  public readonly committed = output();
  /** Escape: drop the change. */
  public readonly cancelled = output();

  readonly #format = inject(LocaleFormat);
  readonly #kinds = inject(PROPERTY_KINDS);
  readonly #context = injectPropertyContext();
  /** Changes when the language changes or the messages load, so the headers and labels are read again. */
  readonly #messages = injectTranslate();

  protected readonly query = signal('');
  protected readonly sorting = signal<PickerSort | undefined>(undefined);

  protected readonly columns = computed((): ReadonlyArray<TableColumn<BackgroundPickerRow>> => {
    this.#messages();

    return tableFromProperties<BackgroundPickerRow>(BACKGROUND_PROPERTIES, BACKGROUND_PICKER_COLUMNS, {
      kinds: this.#kinds,
      context: this.#context,
    }).build();
  });

  /** The rows whose name holds what was typed, in the order asked for. */
  protected readonly shown = computed(() =>
    shownBackgroundRows(this.rows(), this.query(), { sort: this.sorting(), format: this.#format }),
  );

  protected readonly rowValue = originRowValue;
  protected readonly rowLabel = originRowLabel;
  protected readonly rowDisabled = originRowDisabled;
}
