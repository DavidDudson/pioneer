import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { cva } from 'class-variance-authority';

import { Button, ButtonVariant } from '../../actions/button/button.component';
import { Box } from '../../layout/box/box.component';
import { Drawer } from '../../layout/drawer/drawer.component';
import { Dropdown } from '../../layout/dropdown/dropdown.component';
import { Stack } from '../../layout/stack/stack.component';
import { LocaleFormat } from '../../locale/locale-format';
import { Size } from '../../tokens';
import { FilterChip, FilterChipSegment } from '../filter-chip/filter-chip.component';
import { defaultOperator, isComplete, operatorsFor, valueText, withOperator } from './filter-bar.types';
import type { FilterCondition, FilterField, FilterOperator, FilterSearch, Translate } from './filter-bar.types';
import { FilterDrawerRow } from './filter-drawer-row.component';
import { FilterMenu } from './filter-menu.component';
import { FilterValues } from './filter-values.component';

const rowClasses = cva('flex flex-wrap items-center gap-xs')();
const panelClasses = cva('flex flex-col gap-sm border border-line-default bg-surface-base p-sm')();
const PANEL_ID = 'fr-filter-bar-editor';
const SLASH_KEY = '/';

/** A filter as its chip shows it. `index` is its place in `value`; a draft, with no value yet, has none. */
interface ChipView {
  readonly index: number | undefined;
  readonly field: FilterField;
  readonly condition: FilterCondition;
  readonly text: string;
  readonly operators: ReadonlyArray<FilterOperator>;
}

/**
 * Narrows a list with filters, each a chip of segments `[property][operator][value][x]`. *Add filter* opens a
 * searchable property menu, grouped by `FilterField.group`; picking a property makes a draft chip and opens its value
 * editor in place under the bar. The operator is a menu on the chip, and a chip's other segments open the editor. There
 * is no Apply: a draft joins `value` with its first value, and the filter follows each change after. Backspace on a
 * chip removes it, and `/` opens *Add filter*.
 *
 * From `lg` the chips edit in place. Below it they stay visible as read-only removable chips, and a *Filters* button
 * opens a drawer with one row per filter (ADR-0065). The bar wraps and never scrolls sideways.
 *
 * `fields` are what the list can be narrowed by; `value` is the filters, each `{ field, operator, values }`.
 * frontier knows no schemas, so the app maps a field list and a value to and from its own filter state.
 *
 * ```html
 * <fr-filter-bar [fields]="fields()" [(value)]="filters" />
 * ```
 */
@Component({
  selector: 'fr-filter-bar',
  imports: [
    Box,
    Button,
    Drawer,
    Dropdown,
    FilterChip,
    FilterDrawerRow,
    FilterMenu,
    FilterValues,
    NgTemplateOutlet,
    Stack,
    TranslocoPipe,
  ],
  templateUrl: './filter-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', '(document:keydown)': 'keydown($event)' },
})
export class FilterBar {
  public readonly fields = input.required<ReadonlyArray<FilterField>>();
  public readonly value = model<ReadonlyArray<FilterCondition>>([]);
  /** A person typed in the option search of a long `set` field: answer by giving the field the matching options. */
  public readonly searched = output<FilterSearch>();
  /** A long `set` field was scrolled near its end: give the field with this id its next options. */
  public readonly moreRequested = output<string>();

  protected readonly rowClasses = rowClasses;
  protected readonly panelClasses = panelClasses;
  protected readonly panelId = PANEL_ID;
  protected readonly ButtonVariant = ButtonVariant;
  protected readonly Size = Size;

  readonly #transloco = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  /** Any translation event, so the chips' text built in a `computed` stays current. */
  readonly #translations = toSignal(this.#transloco.events$);
  /** Whether *Add filter*'s menu is open. */
  protected readonly menuOpen = signal(false);
  /** Whether the phone Filters drawer is open. */
  protected readonly drawerOpen = signal(false);
  /** A filter picked from the menu that has no value yet, so it is not in `value`. */
  protected readonly draft = signal<FilterCondition | undefined>(undefined);
  /** A filter of `value` whose values were all cleared: it filters nothing, so `value` keeps the last complete one. */
  protected readonly pending = signal<{ readonly index: number; readonly condition: FilterCondition } | undefined>(
    undefined,
  );
  /** Whether the value editor is open, for the draft or for the chip at `editing`. */
  protected readonly panelOpen = signal(false);
  /** The place in `value` of the filter the editor is changing; absent for the draft. */
  protected readonly editing = signal<number | undefined>(undefined);

  protected readonly chips = computed<ReadonlyArray<ChipView>>(() => {
    this.#translations();
    const translate: Translate = (key, params) => this.#transloco.translate(key, params);
    const pending = this.pending();

    const views = this.value().flatMap((condition, index) =>
      this.#view(pending?.index === index ? pending.condition : condition, index, translate),
    );

    const draft = this.draft();
    const draftView = draft === undefined ? [] : this.#view(draft, undefined, translate);

    return [...views, ...draftView];
  });
  /** The filter the editor shows: the draft, or the chip being changed. */
  protected readonly target = computed<ChipView | undefined>(() => {
    const index = this.editing();

    return this.chips().find((chip) => chip.index === index);
  });
  protected readonly count = computed(() => this.value().length);
  /** Every filter as a row of the drawer: its field, and the draft last. */

  protected setValues(values: ReadonlyArray<string>): void {
    const target = this.target();

    if (target !== undefined) {
      this.update(target.index, { ...target.condition, values });
    }
  }

  protected setOperator(chip: ChipView, operator: FilterOperator): void {
    this.update(chip.index, withOperator(chip.condition, operator));
  }

  /** A property was chosen in the menu: it becomes the draft, and its editor opens. */
  protected pick(fieldId: string): void {
    const field = this.fields().find((candidate) => candidate.id === fieldId);

    this.menuOpen.set(false);

    if (field !== undefined) {
      this.draft.set({ field: fieldId, operator: defaultOperator(field.kind), values: [] });
      this.editing.set(undefined);
      this.panelOpen.set(true);
    }
  }

  protected press(chip: ChipView, segment: FilterChipSegment): void {
    const closing = this.panelOpen() && this.editing() === chip.index && segment === FilterChipSegment.Value;

    this.editing.set(chip.index);
    this.panelOpen.set(!closing);
  }

  /** The editor is done: a filter whose values were all cleared filters nothing, so it goes. */
  protected done(): void {
    this.dropCleared();
    this.closePanel();
  }

  /** The drawer was opened or closed; closing it drops a filter whose values were all cleared. */
  protected setDrawer(open: boolean): void {
    this.drawerOpen.set(open);

    if (!open) {
      this.draft.set(undefined);
      this.closePanel();
    }
  }

  /** Removes the filter whose values were all cleared, if any. */
  protected dropCleared(): void {
    const pending = this.pending();

    if (pending !== undefined) {
      this.value.update((filters) => filters.filter((_filter, at) => at !== pending.index));
      this.pending.set(undefined);
    }
  }

  protected remove(chip: ChipView): void {
    if (chip.index === undefined) {
      this.draft.set(undefined);
    } else {
      const { index } = chip;
      const pending = this.pending();

      if (pending !== undefined) {
        this.pending.set(
          pending.index === index
            ? undefined
            : { ...pending, index: pending.index > index ? pending.index - 1 : pending.index },
        );
      }

      this.value.update((filters) => filters.filter((_filter, at) => at !== index));
    }

    this.closePanel();
  }

  /** A draft chip lost focus with its editor closed: nothing was chosen. */
  protected drop(chip: ChipView): void {
    if (chip.index === undefined && !this.panelOpen()) {
      this.draft.set(undefined);
    }
  }

  protected clear(): void {
    this.value.set([]);
    this.draft.set(undefined);
    this.pending.set(undefined);
    this.closePanel();
  }

  /** Commits a changed filter; a draft, which has no index, joins `value` once it is complete. */
  protected update(index: number | undefined, condition: FilterCondition): void {
    if (index !== undefined) {
      if (isComplete(condition)) {
        this.pending.set(undefined);
        this.value.update((filters) => filters.map((filter, at) => (at === index ? condition : filter)));
      } else {
        this.pending.set({ index, condition });
      }

      return;
    }

    if (isComplete(condition)) {
      this.draft.set(undefined);
      this.editing.set(this.value().length);
      this.value.update((filters) => [...filters, condition]);

      return;
    }

    this.draft.set(condition);
  }

  /** `/` opens *Add filter*, unless it is being typed into a field. */
  protected keydown(event: KeyboardEvent): void {
    const { target } = event;

    const typing =
      target instanceof HTMLElement &&
      (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

    if (
      event.key === SLASH_KEY &&
      !typing &&
      !event.defaultPrevented &&
      !this.drawerOpen() &&
      this.fields().length > 0
    ) {
      event.preventDefault();
      this.menuOpen.set(true);
    }
  }

  protected closePanel(): void {
    this.dropCleared();
    this.panelOpen.set(false);
    this.editing.set(undefined);
  }

  #view(condition: FilterCondition, index: number | undefined, translate: Translate): ReadonlyArray<ChipView> {
    const field = this.fields().find((candidate) => candidate.id === condition.field);

    if (field === undefined) {
      return [];
    }

    const text =
      condition.values.length === 0
        ? ''
        : valueText(field, condition, { translate, formatList: (items) => this.#format.list(items) });

    return [{ index, field, condition, text, operators: operatorsFor(field.kind) }];
  }
}
