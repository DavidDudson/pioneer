import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { injectTranslate, LocaleFormat } from '@pioneer/frontier';
import { Picker } from '@pioneer/frontier/data';
import type { PickerSort } from '@pioneer/frontier/data';

import { originRowDisabled, originRowLabel, originRowValue } from '../origin-picker/origin-picker-table';
import type { SlotPickerRow } from './slot-picker-row';
import { shownSlotRows, slotPickerColumns } from './slot-picker-table';

/**
 * Pick one option of a slot that lists its options from a table of its name and source.
 * Opens inline and starts at the search box. The table searches by name on the rows it is given.
 *
 * ```html
 * <pio-slot-picker frInlineEditor [rows]="rows()" [(value)]="draft" ariaLabel="Choice" />
 * ```
 */
@Component({
  selector: 'pio-slot-picker',
  imports: [Picker],
  templateUrl: './slot-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class SlotPicker {
  /** Every option the slot offers. */
  public readonly rows = input.required<ReadonlyArray<SlotPickerRow>>();
  /** The picked option's value; undefined until picked. */
  public readonly value = model<string | undefined>(undefined);
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly placeholder = input<string | undefined>(undefined);
  public readonly disabled = input(false);
  /** The content is still loading: the table shows its loading state instead of the empty one. */
  public readonly loading = input(false);
  /** Opens at once, focused on the search box, as an inline edit does; off for a field that is always on the page. */
  public readonly openOnInit = input(true);
  /** An option was picked: save now. */
  public readonly committed = output();
  /** Escape: drop the change. */
  public readonly cancelled = output();

  readonly #format = inject(LocaleFormat);

  protected readonly query = signal('');
  protected readonly sorting = signal<PickerSort | undefined>(undefined);

  readonly #i18n = inject(TranslocoService);
  /** Changes when the language changes or the messages load, so the headers and labels are read again. */
  readonly #messages = injectTranslate();

  protected readonly columns = computed(() => {
    this.#messages();

    return slotPickerColumns((key, params) => this.#i18n.translate(key, params), this.#format);
  });

  /** The rows whose name holds what was typed, in the order asked for. */
  protected readonly shown = computed(() =>
    shownSlotRows(this.rows(), this.query(), { sort: this.sorting(), format: this.#format }),
  );

  protected readonly rowValue = originRowValue;
  protected readonly rowLabel = originRowLabel;
  protected readonly rowDisabled = originRowDisabled;
}
