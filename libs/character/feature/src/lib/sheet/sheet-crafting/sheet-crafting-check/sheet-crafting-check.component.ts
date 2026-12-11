import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  CharacterPatchField,
  costCoins,
  CRAFTING_SETUP_DAYS,
  craftingOutcome,
  CraftingResult,
} from '@pioneer/character/domain';
import type { CraftingProject } from '@pioneer/character/domain';
import { AsyncButton, Button, Grid, injectTranslate, LocaleFormat, Stack, Text } from '@pioneer/frontier';
import type { SelectOption } from '@pioneer/frontier';
import { DegreeOfSuccess, DegreeOfSuccessSchema } from '@pioneer/rules/sdk';
import type { Coin, CopperValue } from '@pioneer/rules/sdk';
import { coinCounts, OptionPicker } from '@pioneer/rules/ui';

import { CharacterStore } from '../../../data/character-store';
import { COIN_MESSAGES } from '../../inventory/coin-ledger/coin-messages';
import { describeSaveError } from '../../sheet-field';
import { SheetRolls } from '../../sheet-rolls';
import { SheetState } from '../../sheet-state';
import { craftingDc, craftingSkillOf, DEGREE_MESSAGES } from '../sheet-crafting-options';

/** The Crafting check of a project: roll the skill against the item level's DC, or pick the result, then finish the project on it. */
@Component({
  selector: 'pio-sheet-crafting-check',
  imports: [AsyncButton, Button, Grid, OptionPicker, Stack, Text, TranslocoPipe],
  templateUrl: './sheet-crafting-check.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetCraftingCheck {
  readonly #characters = inject(CharacterStore);
  readonly #sheet = inject(SheetState);
  readonly #rolls = inject(SheetRolls);
  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  /** Changes when the language changes or the messages load, so the words built below are read again. */
  readonly #messages = injectTranslate();

  /** The project the check is for. */
  public readonly project = input.required<CraftingProject>();

  /** The degree of the check, rolled or picked. */
  protected readonly degree = signal<string | undefined>(undefined);

  /** The roll card's id when Roll was pressed: the degree of the next roll after it is the one to take. */
  readonly #awaiting = signal<number | undefined>(undefined);

  /** The character's Crafting skill: its rank is the one the check is made at. */
  protected readonly skill = computed(() => craftingSkillOf(this.#sheet.picks.skills()));

  /** Whether the setup days are worked, so the check can be made. */
  protected readonly setUp = computed(() => this.project().daysDone >= CRAFTING_SETUP_DAYS);

  /** The DC of the item's level. */
  protected readonly dc = computed(() => craftingDc(this.project().level));

  protected readonly degreeOptions: Signal<ReadonlyArray<SelectOption<string>>> = computed(() => {
    this.#messages();

    return Object.values(DegreeOfSuccess).map((degree) => ({
      value: degree,
      label: this.#i18n.translate(DEGREE_MESSAGES[degree]),
    }));
  });

  /** Whether the project can be finished: the skill is derived and a result is set. */
  protected readonly canFinish = computed(
    () => this.skill() !== undefined && DegreeOfSuccessSchema.safeParse(this.degree()).success,
  );

  /** What the check's result does to the project: the item for the rest of its price, or the materials back. */
  protected readonly outcome: Signal<string | undefined> = computed(() => {
    this.#messages();
    const skill = this.skill();
    const degree = DegreeOfSuccessSchema.safeParse(this.degree());

    if (skill === undefined || !degree.success) {
      return undefined;
    }

    const result = craftingOutcome(this.project(), { rank: skill.rank, degree: degree.data });

    return result.result === CraftingResult.Made
      ? this.#i18n.translate('character.sheet.crafting.outcomeMade', { pay: this.#coins(result.pay) })
      : this.#i18n.translate('character.sheet.crafting.outcomeLost', { refund: this.#coins(result.refund) });
  });

  public constructor() {
    effect(() => {
      const awaiting = this.#awaiting();
      const view = this.#rolls.last()?.view;

      if (awaiting === undefined || view === undefined || view.id <= awaiting || view.degree === undefined) {
        return;
      }

      this.#awaiting.set(undefined);
      this.degree.set(view.degree.degree);
    });
  }

  protected pickDegree(degree: string | undefined): void {
    this.#awaiting.set(undefined);
    this.degree.set(degree);
  }

  /** Rolls the Crafting skill against the item level's DC; the degree it reaches fills the result. */
  protected roll(): void {
    const skill = this.skill();

    if (skill === undefined) {
      return;
    }

    const before = this.#rolls.last()?.view.id ?? 0;

    this.#awaiting.set(before);
    this.#rolls.typeDc(this.dc());
    this.#rolls.rollAgainst({ name: skill.name, statistic: skill.statistic }, this.dc());

    if ((this.#rolls.last()?.view.id ?? 0) === before) {
      this.#awaiting.set(undefined);
    }
  }

  protected readonly finish = async (): Promise<void> => {
    const skill = this.skill();
    const degree = DegreeOfSuccessSchema.safeParse(this.degree());

    if (skill === undefined || !degree.success) {
      return;
    }

    await this.#characters.patch({ field: CharacterPatchField.FinishCrafting, rank: skill.rank, degree: degree.data });
    this.degree.set(undefined);
  };

  /** The server's reason (a conflict, coins that fall short), else the sheet's own wording. */
  protected readonly describeError = (error: Error): string => {
    const { key, params } = describeSaveError(error);

    return this.#i18n.translate(key, params);
  };

  /** `copper` as coins in words, or "nothing" for none. */
  #coins(copper: CopperValue): string {
    const counts = coinCounts(costCoins(copper));

    return counts.length === 0
      ? this.#i18n.translate('character.sheet.crafting.nothing')
      : counts.map(({ coin, count }) => this.#amount(coin, count)).join(' ');
  }

  #amount(coin: Coin, count: number): string {
    const name: string = this.#i18n.translate(COIN_MESSAGES[coin]);

    return this.#i18n.translate('character.sheet.inventory.ledger.amount', {
      amount: this.#format.number(count),
      coin: name,
    });
  }
}
