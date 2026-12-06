import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { provideInlineEditable } from '@pioneer/frontier';
import { injectPropertyContext, Picker, PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PickerPresentation, PickerSort, PropertyDescriptor, TableColumn } from '@pioneer/frontier/data';

import { provideRulesPropertyKinds } from '../properties/rules-property-kinds';
import { rowDisabled, rowLabel, rowValue, shownTableRows } from './table-picker-rows';
import type { NamedRow } from './table-picker-rows';

/**
 * Pick one row of any entity from a table of its properties. Opens inline and starts at the search box, so it suits an
 * inline editor. A row the character can't take stays in the table, disabled, saying why. The table searches by name
 * and sorts by any sortable column, using the order its property's kind gives, on the rows it is given.
 *
 * ```html
 * <pio-table-picker
 *   frInlineEditor
 *   [rows]="rows()"
 *   [properties]="DEITY_PROPERTIES"
 *   [columns]="DEITY_PICKER_COLUMNS"
 * />
 * ```
 */
@Component({
  selector: 'pio-table-picker',
  imports: [Picker],
  templateUrl: './table-picker.component.html',
  providers: [provideInlineEditable(() => TablePicker), provideRulesPropertyKinds()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class TablePicker<TRow extends NamedRow> {
  /** Every row the slot offers, with the facts of each. */
  public readonly rows = input.required<ReadonlyArray<TRow>>();
  /** What a row has; the columns and the sort order come from it. */
  public readonly properties = input.required<ReadonlyArray<PropertyDescriptor<TRow>>>();
  /** The ids of the properties to show as columns, in order. */
  public readonly columns = input.required<ReadonlyArray<string>>();
  /** The picked row's id; undefined until picked. */
  public readonly value = model<string | undefined>(undefined);
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly placeholder = input<string | undefined>(undefined);
  public readonly disabled = input(false);
  /** The content is still loading: the table shows its loading state instead of the empty one. */
  public readonly loading = input(false);
  /** Opens at once, focused on the search box, as an inline edit does; off for a field that is always on the page. */
  public readonly openOnInit = input(true);
  /** `inline` for an editor with controls beside the picker that the table's modal would cover, such as filters. */
  public readonly presentation = input<PickerPresentation>('auto');
  /** A row to offer for what is typed in the search box, such as a custom-named Lore; it comes last. */
  public readonly typedRow = input<((query: string) => TRow | undefined) | undefined>(undefined);
  /** A row was picked: save now. */
  public readonly committed = output();
  /** Escape: drop the change. */
  public readonly cancelled = output();

  protected readonly query = signal('');
  protected readonly sorting = signal<PickerSort | undefined>(undefined);

  readonly #kinds = inject(PROPERTY_KINDS);
  readonly #context = injectPropertyContext();

  protected readonly tableColumns = computed((): ReadonlyArray<TableColumn<TRow>> =>
    tableFromProperties<TRow>(this.properties(), this.columns(), {
      kinds: this.#kinds,
      context: this.#context,
    }).build(),
  );

  /** The rows whose name holds what was typed, in the order asked for, then the row typed text can add. */
  protected readonly shown = computed((): ReadonlyArray<TRow> => {
    const shown = shownTableRows(
      this.rows(),
      { query: this.query(), sort: this.sorting() },
      {
        properties: this.properties(),
        kinds: this.#kinds,
        context: this.#context,
      },
    );

    const typed = this.typedRow()?.(this.query());

    return typed === undefined ? shown : [...shown, typed];
  });

  protected readonly rowValue = rowValue;
  protected readonly rowLabel = rowLabel;
  protected readonly rowDisabled = rowDisabled;
}
