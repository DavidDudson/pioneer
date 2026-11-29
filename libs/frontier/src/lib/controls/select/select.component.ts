import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { OverlayModule } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, model, signal } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { TranslocoPipe } from '@jsverse/transloco';
import { cva } from 'class-variance-authority';
import { ChevronDown } from 'lucide';

import type { IconGlyph } from '../../icon/icon-glyph';
import { Icon } from '../../icon/icon.component';
import { OverlayAlign, overlayPositions } from '../../overlay-positions';
import { elevationVariants, Tone } from '../../tokens';
import { comboboxOptionDescriptionClasses } from '../combobox/combobox.variants';
import { Control } from '../control';
import { controlVariants, forcedOptionClasses } from '../control.variants';

/** A select option: a value, its label, and optionally a line under the label saying more (why it is marked). */
export interface SelectOption<TValue extends string> {
  readonly value: TValue;
  readonly label: string;
  readonly description?: string;
  /** Used by `fr-segmented`: the option shows this icon alone, and `label` becomes its accessible name. */
  readonly icon?: IconGlyph;
}

const POSITIONS = overlayPositions(OverlayAlign.Start);

const listboxClasses = cva(`z-overlay max-h-listbox overflow-auto border p-2xs ${elevationVariants.overlay}`)();

const optionClasses = cva([
  'cursor-pointer px-sm py-sm font-ui text-body aria-selected:bg-accent-subtle aria-selected:text-accent-fg pointer-fine:py-xs highlighted:bg-surface-sunken',
  forcedOptionClasses,
])();

const placeholderVariants = cva('', { variants: { empty: { true: 'text-fg-subtle', false: '' } } });

/**
 * Plain single-select on `@angular/aria` (combobox + listbox): keyboard
 * navigation, typeahead and ARIA come from the primitive, looks from tokens.
 * `committed` fires when the user picks.
 */
@Component({
  selector: 'fr-select',
  imports: [Combobox, ComboboxPopup, ComboboxWidget, Icon, Listbox, Option, OverlayModule, TranslocoPipe],
  templateUrl: './select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Select<TValue extends string> extends Control implements FormValueControl<TValue | undefined> {
  /** Selected value; `undefined` or `''` shows the placeholder. */
  public readonly value = model<TValue | undefined>(undefined);
  public readonly options = input.required<ReadonlyArray<SelectOption<TValue>>>();
  /** Defaults to "Select…" in the viewer's locale. */
  public readonly placeholder = input<string | undefined>(undefined);

  protected readonly expanded = signal(false);
  protected readonly selected = computed<Array<TValue>>(() => {
    const value = this.value();

    return value === undefined || value === '' ? [] : [value];
  });
  /**
   * The chosen option's label, else the caller's placeholder. `undefined` falls back to the
   * default placeholder through the transloco pipe in the template: unlike `translateSignal`, the
   * pipe doesn't prefix the key with a feature route's message scope.
   */
  protected readonly selectedLabel = computed(
    () => this.options().find((option) => option.value === this.value())?.label ?? this.placeholder(),
  );
  protected readonly triggerClasses = controlVariants({ trigger: true });
  protected readonly positions = POSITIONS;
  protected readonly listboxClasses = listboxClasses;
  protected readonly optionClasses = optionClasses;
  protected readonly caretTone = Tone.Subtle;
  protected readonly caret = ChevronDown;
  protected readonly descriptionClasses = comboboxOptionDescriptionClasses;
  protected readonly labelClasses = computed(() => placeholderVariants({ empty: this.selected().length === 0 }));

  /** Whether the list was open when Escape went down: the primitive closes it before our own handler runs. */
  #openOnEscape = false;

  public constructor() {
    super();
    // Capture phase, so it runs before the combobox closes the list.
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.addEventListener(
      'keydown',
      (event) => {
        this.#openOnEscape = event.key === 'Escape' && this.expanded();
      },
      { capture: true },
    );
  }

  /** Escape on an open list only closes it; on a closed select it drops the change. */
  protected escape(): void {
    if (!this.#openOnEscape) {
      this.cancelled.emit();
    }
  }

  protected choose(values: ReadonlyArray<TValue>): void {
    const [value] = values;
    this.expanded.set(false);

    if (value !== undefined) {
      this.value.set(value);
      this.committed.emit();
    }
  }
}
