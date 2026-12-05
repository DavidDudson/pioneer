import { ChangeDetectionStrategy, Component, computed, inject, input, model, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  Button,
  EmptyState,
  EmptyStateTitle,
  Field,
  FieldError,
  Heading,
  Label,
  LocaleFormat,
  NumberInput,
  Stack,
  Text,
} from '@pioneer/frontier';
import { Picker } from '@pioneer/frontier/data';
import type { PickerSort } from '@pioneer/frontier/data';
import { DamageAdjustment, DamageAdjustmentTargetSchema, DamageAmount } from '@pioneer/rules/sdk';
import type { DamageAdjustmentSubject, DamageAdjustmentTarget } from '@pioneer/rules/sdk';
import { injectTableOptions, provideRulesPropertyKinds, shownRows } from '@pioneer/rules/ui';
import type { ValueOf } from '@pioneer/shared/kernel';

import { DamageTargetOptions } from '../damage-target-options';
import { damageTargetColumns, damageTargetOrder, targetLabel, targetValue } from '../damage-target-table';
import { DAMAGE_ADJUSTMENT_TARGET_KEYS } from '../dice-labels';

/** Which list an editor holds; both are a damage type or group with a value. */
export const AdjustmentKind = { Weakness: 'weakness', Resistance: 'resistance' } as const;

export type AdjustmentKind = ValueOf<typeof AdjustmentKind>;

interface KindKeys {
  readonly heading: string;
  readonly add: string;
  readonly remove: string;
}

const KIND_KEYS: Readonly<Record<AdjustmentKind, KindKeys>> = {
  [AdjustmentKind.Weakness]: {
    heading: 'play.dice.weaknesses',
    add: 'play.dice.addWeakness',
    remove: 'play.dice.removeWeakness',
  },
  [AdjustmentKind.Resistance]: {
    heading: 'play.dice.resistances',
    add: 'play.dice.addResistance',
    remove: 'play.dice.removeResistance',
  },
};

/** Values the playground accepts: plenty for any stat block. */
const VALUE_MIN = 1;
const VALUE_MAX = 99;
const STARTING_VALUE = 5;

interface EntryDisplay {
  readonly adjustment: DamageAdjustment;
  readonly value: string;
  /** The message key naming its target; undefined for a material, which `words` names. */
  readonly key: string | undefined;
  readonly words: string;
}

interface ValueRangeParams {
  readonly minimum: string;
  readonly maximum: string;
}

/**
 * A target's weaknesses or resistances: each type or group with its value, a picker and value box to add
 * one (replacing any for the same type), and a button to remove each.
 */
@Component({
  selector: 'pio-adjustment-editor',
  imports: [
    Button,
    EmptyState,
    EmptyStateTitle,
    Field,
    FieldError,
    Heading,
    Label,
    NumberInput,
    Picker,
    Stack,
    Text,
    TranslocoPipe,
  ],
  templateUrl: './adjustment-editor.component.html',
  providers: [provideRulesPropertyKinds()],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdjustmentEditor {
  readonly #format = inject(LocaleFormat);
  protected readonly options = inject(DamageTargetOptions);
  readonly #tableOptions = injectTableOptions();
  readonly #order = damageTargetOrder(this.#tableOptions);
  protected readonly columns = damageTargetColumns(this.#tableOptions);
  protected readonly labels = DAMAGE_ADJUSTMENT_TARGET_KEYS;
  public readonly kind = input.required<AdjustmentKind>();
  public readonly adjustments = model.required<ReadonlyArray<DamageAdjustment>>();

  protected readonly keys = computed((): KindKeys => KIND_KEYS[this.kind()]);
  protected readonly choice = signal<DamageAdjustmentTarget | undefined>(undefined);
  protected readonly query = signal('');
  protected readonly sorting = signal<PickerSort | undefined>(undefined);
  protected readonly shown = computed(() =>
    shownRows(this.options.targets(), { query: this.query(), sort: this.sorting() }, this.#order),
  );
  protected readonly rowValue = targetValue;
  protected readonly rowLabel = targetLabel;
  protected readonly value = signal(STARTING_VALUE);
  protected readonly valueComplete = signal(true);
  protected readonly valueMin = VALUE_MIN;
  protected readonly valueMax = VALUE_MAX;
  protected readonly valueRange = computed((): ValueRangeParams => ({
    minimum: this.#format.number(VALUE_MIN),
    maximum: this.#format.number(VALUE_MAX),
  }));
  /** The typed value, unset while the box is empty, mid-edit or out of range. */
  readonly #amount = computed((): DamageAmount | undefined => {
    const parsed = DamageAmount.safeParse(this.value());

    return this.valueComplete() && parsed.success && parsed.data <= VALUE_MAX ? parsed.data : undefined;
  });
  protected readonly valueInvalid = computed((): boolean => this.#amount() === undefined);
  protected readonly canAdd = computed((): boolean => this.choice() !== undefined && !this.valueInvalid());
  /** Each entry with its value in the viewer's locale. */
  protected readonly entries = computed((): ReadonlyArray<EntryDisplay> =>
    this.adjustments().map((adjustment) => ({
      adjustment,
      value: this.#format.number(adjustment.value),
      key: this.#keyOf(adjustment.type),
      words: adjustment.type.replaceAll('-', ' '),
    })),
  );

  /** The message key naming a target, when it is one; undefined for a material. */
  #keyOf(type: DamageAdjustmentSubject): string | undefined {
    const target = DamageAdjustmentTargetSchema.safeParse(type);

    return target.success ? this.labels[target.data] : undefined;
  }

  protected add(): void {
    const type = this.choice();
    const value = this.#amount();

    if (type === undefined || value === undefined) {
      return;
    }

    const added = DamageAdjustment.parse({ type, value });
    this.adjustments.update((list) => [...list.filter((entry) => entry.type !== type), added]);
    this.choice.set(undefined);
  }

  protected remove(type: DamageAdjustmentSubject): void {
    this.adjustments.update((list) => list.filter((entry) => entry.type !== type));
  }
}
