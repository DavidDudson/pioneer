import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { injectTranslate, LocaleFormat } from '@pioneer/frontier';
import { injectPropertyContext, Picker, PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PickerSort, TableColumn } from '@pioneer/frontier/data';
import type { MessageParams } from '@pioneer/shared/kernel';

import { originRowDisabled, originRowLabel, originRowValue } from '../origin-picker/origin-picker-table';
import { provideRulesPropertyKinds } from '../properties/rules-property-kinds';
import { SKILL_PICKER_COLUMNS, SKILL_PROPERTIES } from '../properties/slot-properties';
import type { SkillPickerRow } from './slot-picker-row';
import { shownSkillRows, typedLoreRow } from './slot-picker-table';

/**
 * Pick a skill from a table of its governing attribute and the character's rank and modifier in it. Opens inline and
 * starts at the search box. The table searches by name and sorts by name, rank or modifier on the rows it is given.
 *
 * ```html
 * <pio-skill-picker frInlineEditor [rows]="rows()" [(value)]="draft" ariaLabel="Skill" />
 * ```
 */
@Component({
  selector: 'pio-skill-picker',
  imports: [Picker],
  templateUrl: './skill-picker.component.html',
  providers: [provideRulesPropertyKinds()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class SkillPicker {
  /** Every skill the slot offers, with the character's standing in it. */
  public readonly rows = input.required<ReadonlyArray<SkillPickerRow>>();
  /** The picked skill; undefined until picked. */
  public readonly value = model<string | undefined>(undefined);
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly placeholder = input<string | undefined>(undefined);
  public readonly disabled = input(false);
  /** What is typed in the search box and names no skill on offer can be added as a Lore (a custom-named one). */
  public readonly allowLore = input(false);
  /** The content is still loading: the table shows its loading state instead of the empty one. */
  public readonly loading = input(false);
  /** A skill was picked: save now. */
  public readonly committed = output();
  /** Escape: drop the change. */
  public readonly cancelled = output();

  readonly #format = inject(LocaleFormat);
  readonly #kinds = inject(PROPERTY_KINDS);
  readonly #context = injectPropertyContext();

  protected readonly query = signal('');
  protected readonly sorting = signal<PickerSort | undefined>(undefined);

  readonly #i18n = inject(TranslocoService);
  /** Changes when the language changes or the messages load, so the headers and labels are read again. */
  readonly #messages = injectTranslate();

  readonly #say = (key: string, params?: MessageParams): string => this.#i18n.translate(key, params);

  protected readonly columns = computed((): ReadonlyArray<TableColumn<SkillPickerRow>> => {
    this.#messages();

    return tableFromProperties<SkillPickerRow>(SKILL_PROPERTIES, SKILL_PICKER_COLUMNS, {
      kinds: this.#kinds,
      context: this.#context,
    }).build();
  });

  /** The rows whose name holds what was typed, in the order asked for. */
  protected readonly shown = computed(() => {
    const rows = shownSkillRows(this.rows(), this.query(), { sort: this.sorting(), format: this.#format });
    const lore = this.allowLore() ? typedLoreRow(this.query(), this.rows(), this.#say) : undefined;

    return lore === undefined ? rows : [...rows, lore];
  });

  protected readonly rowValue = originRowValue;
  protected readonly rowLabel = originRowLabel;
  protected readonly rowDisabled = originRowDisabled;
}
