import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import type { ValueOf } from '@pioneer/shared/kernel';
import { cva } from 'class-variance-authority';
import { X } from 'lucide';

import { Button, ButtonVariant } from '../../actions/button/button.component';
import { Icon } from '../../icon/icon.component';
import { Dropdown } from '../../layout/dropdown/dropdown.component';
import { Text } from '../../text/text/text.component';
import { Size } from '../../tokens';
import { FilterOperator, OPERATOR_LABELS, takesValues } from '../filter-bar/filter-bar.types';

/** The part of a chip that was pressed, so the editor opens on it. */
export const FilterChipSegment = { Property: 'property', Operator: 'operator', Value: 'value' } as const;

export type FilterChipSegment = ValueOf<typeof FilterChipSegment>;

const PHRASE_KEYS = {
  is: 'frontier.filterChip.phrase.is',
  isNot: 'frontier.filterChip.phrase.isNot',
  isAnyOf: 'frontier.filterChip.phrase.isAnyOf',
  between: 'frontier.filterChip.phrase.between',
  isEmpty: 'frontier.filterChip.phrase.isEmpty',
} as const satisfies Record<FilterOperator, string>;

const chipClasses = cva('inline-flex h-control-sm items-stretch border border-line-default bg-surface-base')();

/** A segment of the chip and the text it shows. */
interface ChipSegment {
  readonly segment: FilterChipSegment;
  readonly label: string;
}

/**
 * A filter as a group of segments: `[property][operator][value][x]`. Each segment is a button that opens the chip's
 * editor (`expanded`, and `controls` names the editor's id); the cross removes the chip, and so does Backspace
 * while focus is inside it. Each segment is a Tab stop: a filter bar that holds several chips owns the roving focus. A draft chip, one with no `value`, is dropped when focus leaves it and its editor is
 * closed. frontier knows no schemas: the labels arrive already translated and the value already formatted.
 *
 * ```html
 * <fr-filter-chip property="Rarity" [operator]="op" value="Rare" (segmentPressed)="open($event)" (removed)="remove()" />
 * ```
 */
@Component({
  selector: 'fr-filter-chip',
  imports: [Button, Dropdown, Icon, Text, TranslocoPipe],
  templateUrl: './filter-chip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'group',
    '[class]': 'classes',
    '[attr.aria-label]': 'phrase()',
    '(keydown)': 'keydown($event)',
    '(pointerdown)': 'pressing = true',
    '(click)': 'pressing = false',
    '(focusout)': 'blurred($event)',
  },
})
export class FilterChip {
  /** The property's label, already translated. */
  public readonly property = input.required<string>();
  public readonly operator = input<FilterOperator>(FilterOperator.Is);
  /** The value as it reads, already formatted; empty for a draft, and for `is empty`, which has none. */
  public readonly value = input('');
  /** Whether the chip's editor is open. */
  public readonly expanded = input(false);
  /** The id of the chip's editor, for `aria-controls`. */
  public readonly controls = input<string | undefined>(undefined);
  /**
   * The operators the chip offers. With more than one, the operator segment is an `fr-dropdown` menu of them and a
   * pick fires `operatorChanged`; with none or one it is a plain segment that opens the editor.
   */
  public readonly operators = input<ReadonlyArray<FilterOperator>>([]);
  /** The chip only shows its filter: its segments are text, and only the cross, which removes it, is a control. */
  public readonly readonly = input(false, { transform: booleanAttribute });
  public readonly segmentPressed = output<FilterChipSegment>();
  public readonly operatorChanged = output<FilterOperator>();
  protected readonly operatorMenuOpen = signal(false);
  public readonly removed = output();
  /** A draft chip lost focus with no editor open: nothing was chosen, so it goes. */
  public readonly dropped = output();

  protected readonly classes = chipClasses;
  protected readonly Size = Size;
  protected readonly Segment = FilterChipSegment;
  protected readonly ButtonVariant = ButtonVariant;
  protected readonly closeIcon = X;

  /** A press is under way inside the chip: some browsers give a clicked button no focus, so `focusout` has no target. */
  protected pressing = false;

  readonly #transloco = inject(TranslocoService);
  /** Any translation event (a bundle loaded, the language changed), so messages built in a `computed` stay current. */
  readonly #translations = toSignal(this.#transloco.events$);

  protected readonly operatorLabels = OPERATOR_LABELS;
  protected readonly menu = computed(() => !this.readonly() && this.operators().length > 1);
  protected readonly isDraft = computed(() => takesValues(this.operator()) && this.value() === '');
  /** The three segments that open the editor, in reading order. */
  protected readonly segments = computed<ReadonlyArray<ChipSegment>>(() => {
    this.#translations();

    const lead: ReadonlyArray<ChipSegment> = [
      { segment: FilterChipSegment.Property, label: this.property() },
      { segment: FilterChipSegment.Operator, label: this.#transloco.translate(OPERATOR_LABELS[this.operator()]) },
    ];

    // An operator that takes no values, `is empty`, ends the chip: it has no value segment.
    if (!takesValues(this.operator())) {
      return lead;
    }

    return [
      ...lead,
      {
        segment: FilterChipSegment.Value,
        label: this.isDraft() ? this.#transloco.translate('frontier.filterChip.emptyValue') : this.value(),
      },
    ];
  });
  /** The whole chip as one phrase: its group name, and the base of the remove button's. */
  protected readonly phrase = computed(() => {
    this.#translations();
    const property = this.property();

    if (this.isDraft()) {
      const operator = this.#transloco.translate(OPERATOR_LABELS[this.operator()]);

      return this.#transloco.translate('frontier.filterChip.draftPhrase', { property, operator });
    }

    return this.#transloco.translate(PHRASE_KEYS[this.operator()], { property, value: this.value() });
  });

  /** Backspace on a segment removes the chip; a held key removes one chip, not the ones behind it. */
  protected keydown(event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !event.repeat) {
      this.removed.emit();
    }
  }

  protected pickOperator(operator: FilterOperator): void {
    this.operatorMenuOpen.set(false);
    this.operatorChanged.emit(operator);
  }

  protected blurred(event: FocusEvent): void {
    const next = event.relatedTarget;
    const stays = next instanceof Node && event.currentTarget instanceof Node && event.currentTarget.contains(next);
    const inMenu = next instanceof Element && next.closest('.cdk-overlay-container') !== null;
    const leftWindow = !document.hasFocus();

    if (this.isDraft() && !this.expanded() && !stays && !inMenu && !this.pressing && !leftWindow) {
      this.dropped.emit();
    }
  }
}
