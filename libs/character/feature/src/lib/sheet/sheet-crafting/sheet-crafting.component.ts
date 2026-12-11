import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { form, FormField, validateStandardSchema } from '@angular/forms/signals';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  CharacterPatchField,
  costCoins,
  CraftDays,
  CRAFTING_SETUP_DAYS,
  craftingOutcome,
  CraftingResult,
  EarnRank,
} from '@pioneer/character/domain';
import {
  AsyncButton,
  Field,
  FieldError,
  Grid,
  injectTranslate,
  Label,
  LocaleFormat,
  NumberInput,
  Stack,
  Text,
} from '@pioneer/frontier';
import type { SelectOption } from '@pioneer/frontier';
import { ContentId, DegreeOfSuccess, DegreeOfSuccessSchema } from '@pioneer/rules/sdk';
import type { Coin, CopperValue } from '@pioneer/rules/sdk';
import { coinCounts, OptionPicker } from '@pioneer/rules/ui';
import * as z from 'zod';

import { CharacterStore } from '../../data/character-store';
import { COIN_MESSAGES } from '../inventory/coin-ledger/coin-messages';
import { describeSaveError } from '../sheet-field';
import { SheetState } from '../sheet-state';
import {
  CRAFT_RANKS,
  craftingOffer,
  DEGREE_MESSAGES,
  itemName,
  materialsFor,
  RANK_MESSAGES,
  Withheld,
} from './sheet-crafting-options';
import type { WithheldFormula } from './sheet-crafting-options';

/** What the days field checks: the days the server takes for one edit. */
const WorkedSchema = z.object({ days: CraftDays });

/** The days worked at once. */
interface WorkedModel {
  readonly days: number;
}

/** Crafting: start a project from a formula, work its days, then finish it on the Crafting check or give it up. */
@Component({
  selector: 'pio-sheet-crafting',
  imports: [
    AsyncButton,
    Field,
    FieldError,
    FormField,
    Grid,
    Label,
    NumberInput,
    OptionPicker,
    Stack,
    Text,
    TranslocoPipe,
  ],
  templateUrl: './sheet-crafting.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetCrafting {
  readonly #characters = inject(CharacterStore);
  readonly #sheet = inject(SheetState);
  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  /** Changes when the language changes or the messages load, so the words built below are read again. */
  readonly #messages = injectTranslate();

  /** The item to start a project on, while none is under way. */
  protected readonly item = signal<string | undefined>(undefined);
  /** The rank in Crafting the player reports for starting a project: it decides which items are offered. */
  protected readonly startRank = signal<string | undefined>(undefined);
  /** The rank in Crafting and the degree of the check, for finishing. */
  protected readonly rank = signal<string | undefined>(undefined);
  protected readonly degree = signal<string | undefined>(undefined);

  protected readonly worked = signal<WorkedModel>({ days: 1 });
  protected readonly workedForm = form(this.worked, (path) => {
    validateStandardSchema(path, WorkedSchema);
  });

  /** The project under way. */
  protected readonly project = computed(() => this.#sheet.character()?.document.build.crafting);

  /** The items on offer for the reported rank, and the ones left out with why. */
  readonly #offer = computed(() => {
    const character = this.#sheet.character();
    const rank = EarnRank.safeParse(this.startRank());

    return character === undefined
      ? undefined
      : craftingOffer(character, this.#sheet.equipment.data(), rank.success ? rank.data : undefined);
  });

  protected readonly itemOptions: Signal<ReadonlyArray<SelectOption<string>>> = computed(
    () => this.#offer()?.options ?? [],
  );

  /** Why each formula left out is not offered, in words. */
  protected readonly withheldLines: Signal<ReadonlyArray<string>> = computed(() => {
    this.#messages();

    return (this.#offer()?.withheld ?? []).map((formula) => this.#withheldLine(formula));
  });

  /** Whether the item and the rank are both picked, so a project can start. */
  protected readonly canStart = computed(() => this.item() !== undefined && this.startRank() !== undefined);

  /** Whether the formula book has any item to craft, offered or not. */
  protected readonly hasFormulas = computed(() => {
    const offer = this.#offer();

    return offer !== undefined && offer.options.length + offer.withheld.length > 0;
  });

  protected readonly rankOptions: Signal<ReadonlyArray<SelectOption<string>>> = computed(() => {
    this.#messages();

    return CRAFT_RANKS.map((rank) => ({ value: rank, label: this.#i18n.translate(RANK_MESSAGES[rank]) }));
  });

  protected readonly degreeOptions: Signal<ReadonlyArray<SelectOption<string>>> = computed(() => {
    this.#messages();

    return Object.values(DegreeOfSuccess).map((degree) => ({
      value: degree,
      label: this.#i18n.translate(DEGREE_MESSAGES[degree]),
    }));
  });

  /** What starting the picked item costs in raw materials, in coins. */
  protected readonly materials: Signal<string | undefined> = computed(() => {
    this.#messages();
    const registry = this.#sheet.equipment.data();
    const item = this.item();
    const cost = registry === undefined || item === undefined ? undefined : materialsFor(registry, item);

    return cost === undefined ? undefined : this.#coins(cost);
  });

  /** What the project is, in words: the item, the days worked against the setup and the materials paid. */
  protected readonly projectLine: Signal<string | undefined> = computed(() => {
    this.#messages();
    const project = this.project();

    return project === undefined
      ? undefined
      : this.#i18n.translate('character.sheet.crafting.project', {
          item: itemName(this.#sheet.equipment.data(), project.item),
          done: project.daysDone,
          setup: CRAFTING_SETUP_DAYS,
          materials: this.#coins(project.materials),
        });
  });

  /** Whether the setup days are worked, so the check can be made. */
  protected readonly setUp = computed(() => (this.project()?.daysDone ?? 0) >= CRAFTING_SETUP_DAYS);

  /** What the chosen rank and degree do to the project: the item for the rest of its price, or the materials back. */
  protected readonly outcome: Signal<string | undefined> = computed(() => {
    this.#messages();
    const project = this.project();
    const rank = EarnRank.safeParse(this.rank());
    const degree = DegreeOfSuccessSchema.safeParse(this.degree());

    if (project === undefined || !rank.success || !degree.success) {
      return undefined;
    }

    const result = craftingOutcome(project, { rank: rank.data, degree: degree.data });

    return result.result === CraftingResult.Made
      ? this.#i18n.translate('character.sheet.crafting.outcomeMade', { pay: this.#coins(result.pay) })
      : this.#i18n.translate('character.sheet.crafting.outcomeLost', { refund: this.#coins(result.refund) });
  });

  protected readonly start = async (): Promise<void> => {
    const item = this.item();
    const rank = EarnRank.safeParse(this.startRank());

    if (item === undefined || !rank.success) {
      return;
    }

    await this.#characters.patch({
      field: CharacterPatchField.StartCrafting,
      item: ContentId.parse(item),
      rank: rank.data,
    });
    this.item.set(undefined);
  };

  protected readonly work = async (): Promise<void> => {
    const { days } = WorkedSchema.parse(this.worked());

    await this.#characters.patch({ field: CharacterPatchField.WorkCrafting, days });
  };

  protected readonly finish = async (): Promise<void> => {
    const rank = EarnRank.safeParse(this.rank());
    const degree = DegreeOfSuccessSchema.safeParse(this.degree());

    if (!rank.success || !degree.success) {
      return;
    }

    await this.#characters.patch({
      field: CharacterPatchField.FinishCrafting,
      rank: rank.data,
      degree: degree.data,
    });
    this.rank.set(undefined);
    this.degree.set(undefined);
  };

  protected readonly cancel = async (): Promise<void> => {
    await this.#characters.patch({ field: CharacterPatchField.CancelCrafting });
  };

  /** The server's reason (a conflict, coins that fall short), else the sheet's own wording. */
  protected readonly describeError = (error: Error): string => {
    const { key, params } = describeSaveError(error);

    return this.#i18n.translate(key, params);
  };

  /** Why `formula` is not offered, in words. */
  #withheldLine({ name, level, reason, needs }: WithheldFormula): string {
    if (reason === Withheld.Level) {
      return this.#i18n.translate('character.sheet.crafting.withheldLevel', { item: name, level });
    }

    const rank: string = this.#i18n.translate(RANK_MESSAGES[needs]);

    return this.#i18n.translate('character.sheet.crafting.withheldRank', { item: name, level, rank });
  }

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
