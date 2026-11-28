import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { injectTranslate, LocaleFormat } from '@pioneer/frontier';
import { injectPropertyContext, Picker, PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PickerSort, TableColumn } from '@pioneer/frontier/data';

import { originRowDisabled, originRowLabel, originRowValue } from '../origin-picker/origin-picker-table';
import { KEY_ATTRIBUTE_PICKER_COLUMNS, KEY_ATTRIBUTE_PROPERTIES } from '../properties/class-properties';
import { provideRulesPropertyKinds } from '../properties/rules-property-kinds';
import type { KeyAttributePickerRow } from './class-picker-row';
import { shownKeyAttributeRows } from './class-picker-table';

/**
 * Pick a class's key attribute from a table of the attributes it allows, with the character's modifier and score in
 * each. Opens inline and starts at the search box. The table searches by name and sorts by name or modifier on the rows
 * it is given.
 *
 * ```html
 * <pio-key-attribute-picker frInlineEditor [rows]="rows()" [(value)]="draft" ariaLabel="Key attribute" />
 * ```
 */
@Component({
  selector: 'pio-key-attribute-picker',
  imports: [Picker],
  templateUrl: './key-attribute-picker.component.html',
  providers: [provideRulesPropertyKinds()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class KeyAttributePicker {
  /** Every attribute the class allows, with the character's standing in it. */
  public readonly rows = input.required<ReadonlyArray<KeyAttributePickerRow>>();
  /** The picked key attribute; undefined until picked. */
  public readonly value = model<string | undefined>(undefined);
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly placeholder = input<string | undefined>(undefined);
  public readonly disabled = input(false);
  /** The content is still loading: the table shows its loading state instead of the empty one. */
  public readonly loading = input(false);
  /** A key attribute was picked: save now. */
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

  protected readonly columns = computed((): ReadonlyArray<TableColumn<KeyAttributePickerRow>> => {
    this.#messages();

    return tableFromProperties<KeyAttributePickerRow>(KEY_ATTRIBUTE_PROPERTIES, KEY_ATTRIBUTE_PICKER_COLUMNS, {
      kinds: this.#kinds,
      context: this.#context,
    }).build();
  });

  /** The rows whose name holds what was typed, in the order asked for. */
  protected readonly shown = computed(() =>
    shownKeyAttributeRows(this.rows(), this.query(), { sort: this.sorting(), format: this.#format }),
  );

  protected readonly rowValue = originRowValue;
  protected readonly rowLabel = originRowLabel;
  protected readonly rowDisabled = originRowDisabled;
}
