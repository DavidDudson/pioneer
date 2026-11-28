import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { injectTranslate, LocaleFormat } from '@pioneer/frontier';
import { injectPropertyContext, Picker, PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PickerSort, TableColumn } from '@pioneer/frontier/data';

import { ANCESTRY_PICKER_COLUMNS, ANCESTRY_PROPERTIES } from '../properties/origin-properties';
import { provideRulesPropertyKinds } from '../properties/rules-property-kinds';
import type { AncestryPickerRow } from './origin-picker-row';
import { originRowDisabled, originRowLabel, originRowValue, shownAncestryRows } from './origin-picker-table';

/**
 * Pick an ancestry from a table of what decides the choice: hit points, size, speed, attribute boosts and flaws, the
 * languages it speaks and its traits. Opens inline and starts at the search box. The table searches by name and sorts
 * by name, hit points or speed on the rows it is given.
 *
 * ```html
 * <pio-ancestry-picker frInlineEditor [rows]="rows()" [(value)]="draft" ariaLabel="Ancestry" />
 * ```
 */
@Component({
  selector: 'pio-ancestry-picker',
  imports: [Picker],
  templateUrl: './ancestry-picker.component.html',
  providers: [provideRulesPropertyKinds()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class AncestryPicker {
  /** Every ancestry the slot offers, with the facts of each. */
  public readonly rows = input.required<ReadonlyArray<AncestryPickerRow>>();
  /** The picked ancestry's id; undefined until picked. */
  public readonly value = model<string | undefined>(undefined);
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly placeholder = input<string | undefined>(undefined);
  public readonly disabled = input(false);
  /** The content is still loading: the table shows its loading state instead of the empty one. */
  public readonly loading = input(false);
  /** A ancestry was picked: save now. */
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

  protected readonly columns = computed((): ReadonlyArray<TableColumn<AncestryPickerRow>> => {
    this.#messages();

    return tableFromProperties<AncestryPickerRow>(ANCESTRY_PROPERTIES, ANCESTRY_PICKER_COLUMNS, {
      kinds: this.#kinds,
      context: this.#context,
    }).build();
  });

  /** The rows whose name holds what was typed, in the order asked for. */
  protected readonly shown = computed(() =>
    shownAncestryRows(this.rows(), this.query(), { sort: this.sorting(), format: this.#format }),
  );

  protected readonly rowValue = originRowValue;
  protected readonly rowLabel = originRowLabel;
  protected readonly rowDisabled = originRowDisabled;
}
