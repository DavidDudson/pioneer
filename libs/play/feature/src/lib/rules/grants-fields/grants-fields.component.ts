import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Field, FieldError, FieldHint, Label, NumberInput, Stack, TextArea } from '@pioneer/frontier';
import { LEVEL_MAX, LEVEL_MIN } from '@pioneer/rules/sdk';
import { SLOT_PICKER_COLUMNS, SLOT_PROPERTIES, TablePicker } from '@pioneer/rules/ui';
import type { SlotPickerRow } from '@pioneer/rules/ui';

import { withPick } from '../grant-choices';
import { GrantsStatus } from '../grants-check';
import type { GrantsCheck } from '../grants-check';
import { LinesField } from '../lines-field/lines-field.component';
import { CheckStatus } from '../rules-check';
import type { JsonProblem } from '../rules-check';

const ENTRY_ROWS = 16;
const ROOT_ROWS = 4;
const PICK_ROWS = 3;
const TOGGLE_ROWS = 2;

/** What each line field says of lines that do not read; each message takes `count` and `lines`. */
const LINE_ERRORS = {
  roots: 'play.rules.badRoots',
  picks: 'play.rules.badPicks',
  toggles: 'play.rules.badToggles',
  facts: 'play.rules.badFacts',
} as const;

const FACT_ROWS = 4;

/** An open slot as the fields offer it: its slot as typed, what it asks, and its options. */
interface OpenSlot {
  readonly slot: string;
  readonly title: string;
  readonly rows: ReadonlyArray<SlotPickerRow>;
}

/**
 * The grants tool's inputs, each with its own problem: the entries as JSON, the roots, the level, the picks, the
 * toggles and the roll options. Each open slot with something to pick gets a table that writes its pick; one with nothing on offer (a query
 * that matches nothing, or listed options whose predicates are all false) says so in the result instead.
 */
@Component({
  selector: 'pio-grants-fields',
  imports: [Field, FieldError, FieldHint, Label, LinesField, NumberInput, Stack, TablePicker, TextArea, TranslocoPipe],
  templateUrl: './grants-fields.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrantsFields {
  protected readonly slotProperties = SLOT_PROPERTIES;
  protected readonly slotColumns = SLOT_PICKER_COLUMNS;

  protected readonly CheckStatus = CheckStatus;
  protected readonly entryRows = ENTRY_ROWS;
  protected readonly rootRows = ROOT_ROWS;
  protected readonly pickRows = PICK_ROWS;
  protected readonly toggleRows = TOGGLE_ROWS;
  protected readonly lineErrors = LINE_ERRORS;
  protected readonly levelRange = { min: LEVEL_MIN, max: LEVEL_MAX };
  protected readonly factRows = FACT_ROWS;
  public readonly check = input.required<GrantsCheck>();
  public readonly entries = model.required<string>();
  public readonly roots = model.required<string>();
  public readonly picks = model.required<string>();
  public readonly toggles = model.required<string>();
  public readonly level = model.required<number>();
  public readonly facts = model.required<string>();
  /** The core rules pack did not load, so the roll options cannot be read. */
  public readonly coreRulesFailed = input(false);

  protected readonly entriesProblem = computed((): JsonProblem | undefined => {
    const result = this.check();

    return result.status === GrantsStatus.Problems ? result.entries : undefined;
  });

  protected readonly badRoots = computed((): ReadonlyArray<number> => {
    const result = this.check();

    return result.status === GrantsStatus.Problems ? result.rootLines : [];
  });

  protected readonly badPicks = computed((): ReadonlyArray<number> => {
    const result = this.check();

    return result.status === GrantsStatus.Problems ? result.pickLines : [];
  });

  protected readonly badToggles = computed((): ReadonlyArray<number> => {
    const result = this.check();

    return result.status === GrantsStatus.Problems ? result.toggleLines : [];
  });

  protected readonly badLevel = computed((): boolean => {
    const result = this.check();

    return result.status === GrantsStatus.Problems && result.badLevel;
  });

  protected readonly openSlots = computed((): ReadonlyArray<OpenSlot> => {
    const result = this.check();

    return result.status === GrantsStatus.Valid
      ? result.open
          .filter((open) => open.options.length > 0)
          .map(({ slot, title, options }) => ({
            slot,
            title,
            rows: options.map(({ value, label }): SlotPickerRow => ({
              id: value,
              name: label,
              sources: [],
              facts: undefined,
              disabledReason: undefined,
            })),
          }))
      : [];
  });

  protected readonly badFacts = computed((): ReadonlyArray<number> => {
    const result = this.check();

    return result.status === GrantsStatus.Problems ? result.factLines : [];
  });

  /** Picks `value` for `slot`, replacing any earlier pick for it. */
  protected answer(slot: string, value: string | undefined): void {
    if (value !== undefined) {
      this.picks.update((text) => withPick(text, slot, value));
    }
  }
}
