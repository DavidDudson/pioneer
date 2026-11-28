import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { injectTranslate, LocaleFormat } from '@pioneer/frontier';
import { injectPropertyContext, Picker, PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PickerSort, TableColumn } from '@pioneer/frontier/data';

import { originRowDisabled, originRowLabel, originRowValue } from '../origin-picker/origin-picker-table';
import { provideRulesPropertyKinds } from '../properties/rules-property-kinds';
import { ATTRIBUTE_PICKER_COLUMNS, ATTRIBUTE_PROPERTIES } from '../properties/slot-properties';
import type { AttributePickerRow } from './slot-picker-row';
import { shownAttributeRows } from './slot-picker-table';

/**
 * Pick an attribute for a boost from a table of the character's modifier in it and what the boost makes it. Opens
 * inline and starts at the search box. The table searches by name and sorts by name or modifier on the rows it is given.
 *
 * ```html
 * <pio-attribute-picker frInlineEditor [rows]="rows()" [(value)]="draft" ariaLabel="Boost" />
 * ```
 */
@Component({
  selector: 'pio-attribute-picker',
  imports: [Picker],
  templateUrl: './attribute-picker.component.html',
  providers: [provideRulesPropertyKinds()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class AttributePicker {
  /** Every attribute the slot offers, with the character's modifier in it. */
  public readonly rows = input.required<ReadonlyArray<AttributePickerRow>>();
  /** The picked attribute; undefined until picked. */
  public readonly value = model<string | undefined>(undefined);
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly placeholder = input<string | undefined>(undefined);
  public readonly disabled = input(false);
  /** The content is still loading: the table shows its loading state instead of the empty one. */
  public readonly loading = input(false);
  /** An attribute was picked: save now. */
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

  protected readonly columns = computed((): ReadonlyArray<TableColumn<AttributePickerRow>> => {
    this.#messages();

    return tableFromProperties<AttributePickerRow>(ATTRIBUTE_PROPERTIES, ATTRIBUTE_PICKER_COLUMNS, {
      kinds: this.#kinds,
      context: this.#context,
    }).build();
  });

  /** The rows whose name holds what was typed, in the order asked for. */
  protected readonly shown = computed(() =>
    shownAttributeRows(this.rows(), this.query(), { sort: this.sorting(), format: this.#format }),
  );

  protected readonly rowValue = originRowValue;
  protected readonly rowLabel = originRowLabel;
  protected readonly rowDisabled = originRowDisabled;
}
