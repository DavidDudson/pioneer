import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { form, FormField, validateStandardSchema } from '@angular/forms/signals';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  batchRefusal,
  CharacterPatchField,
  costCoins,
  CraftDays,
  CRAFTING_SETUP_DAYS,
  ItemQuantity,
} from '@pioneer/character/domain';
import {
  AsyncButton,
  Field,
  FieldError,
  FieldHint,
  Grid,
  injectTranslate,
  Label,
  LocaleFormat,
  NumberInput,
  Stack,
  Text,
} from '@pioneer/frontier';
import type { SelectOption } from '@pioneer/frontier';
import { ContentId } from '@pioneer/rules/sdk';
import type { Coin, CopperValue } from '@pioneer/rules/sdk';
import { coinCounts, OptionPicker } from '@pioneer/rules/ui';
import * as z from 'zod';

import { CharacterStore } from '../../data/character-store';
import { COIN_MESSAGES } from '../inventory/coin-ledger/coin-messages';
import { describeSaveError } from '../sheet-field';
import { SheetState } from '../sheet-state';
import { SheetCraftingCheck } from './sheet-crafting-check/sheet-crafting-check.component';
import {
  batchOf,
  craftingOffer,
  craftingSkillOf,
  itemName,
  materialsFor,
  RANK_MESSAGES,
  Withheld,
} from './sheet-crafting-options';
import type { WithheldFormula } from './sheet-crafting-options';

/** What the days field checks: the days the server takes for one edit. */
const WorkedSchema = z.object({ days: CraftDays });

/** What the quantity field checks: the items one project makes. */
const QuantitySchema = z.object({ quantity: ItemQuantity });

/** The items a project makes, as typed. */
interface QuantityModel {
  readonly quantity: number;
}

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
    FieldHint,
    FormField,
    Grid,
    Label,
    NumberInput,
    OptionPicker,
    SheetCraftingCheck,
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

  protected readonly worked = signal<WorkedModel>({ days: 1 });
  protected readonly workedForm = form(this.worked, (path) => {
    validateStandardSchema(path, WorkedSchema);
  });

  /** The items the project makes, for an item sold in batches. */
  protected readonly made = signal<QuantityModel>({ quantity: 1 });
  protected readonly madeForm = form(this.made, (path) => {
    validateStandardSchema(path, QuantitySchema);
  });

  /** The project under way. */
  protected readonly project = computed(() => this.#sheet.character()?.document.build.crafting);

  /** The rank in the character's Crafting skill, undefined while it is untrained. */
  protected readonly craftRank = computed(() => craftingSkillOf(this.#sheet.picks.skills())?.rank);

  /** The items on offer for the Crafting rank, and the ones left out with why. */
  readonly #offer = computed(() => {
    const character = this.#sheet.character();

    return character === undefined
      ? undefined
      : craftingOffer(character, this.#sheet.equipment.data(), this.craftRank());
  });

  protected readonly itemOptions: Signal<ReadonlyArray<SelectOption<string>>> = computed(
    () => this.#offer()?.options ?? [],
  );

  /** Why each formula left out is not offered, in words. */
  protected readonly withheldLines: Signal<ReadonlyArray<string>> = computed(() => {
    this.#messages();

    return (this.#offer()?.withheld ?? []).map((formula) => this.#withheldLine(formula));
  });

  /** How many of the picked item a batch holds; undefined with no item picked. */
  protected readonly batch: Signal<ItemQuantity | undefined> = computed(() => {
    const registry = this.#sheet.equipment.data();
    const item = this.item();

    return registry === undefined || item === undefined ? undefined : batchOf(registry, item);
  });

  /** Whether the picked item is sold in batches, so the section asks how many to make. */
  protected readonly batched = computed(() => (this.batch() ?? 1) > 1);

  /** The items to make: the quantity asked for an item sold in batches, else one. */
  readonly #quantity = computed(() => {
    const parsed = ItemQuantity.safeParse(this.batched() ? this.made().quantity : 1);

    return parsed.success ? parsed.data : undefined;
  });

  /** Whether an item is picked, Crafting is trained and the quantity fits the item's batch, so a project can start. */
  protected readonly canStart = computed(() => {
    const batch = this.batch();
    const quantity = this.#quantity();

    return (
      this.item() !== undefined &&
      this.craftRank() !== undefined &&
      batch !== undefined &&
      quantity !== undefined &&
      batchRefusal(batch, quantity) === undefined
    );
  });

  /** Whether the formula book has any item to craft, offered or not. */
  protected readonly hasFormulas = computed(() => {
    const offer = this.#offer();

    return offer !== undefined && offer.options.length + offer.withheld.length > 0;
  });

  /** What starting the picked item costs in raw materials, in coins. */
  protected readonly materials: Signal<string | undefined> = computed(() => {
    this.#messages();
    const registry = this.#sheet.equipment.data();
    const item = this.item();
    const quantity = this.#quantity();

    const cost =
      registry === undefined || item === undefined || quantity === undefined
        ? undefined
        : materialsFor(registry, item, quantity);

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
          quantity: project.quantity,
          done: project.daysDone,
          setup: CRAFTING_SETUP_DAYS,
          materials: this.#coins(project.materials),
        });
  });

  protected readonly start = async (): Promise<void> => {
    const item = this.item();
    const rank = this.craftRank();
    const quantity = this.#quantity();

    if (item === undefined || rank === undefined || quantity === undefined) {
      return;
    }

    await this.#characters.patch({
      field: CharacterPatchField.StartCrafting,
      item: ContentId.parse(item),
      rank,
      quantity,
    });

    this.item.set(undefined);
    this.made.set({ quantity: 1 });
  };

  /** Picks the item, and a batch of it when it is sold in batches. */
  protected readonly pick = (item: string | undefined): void => {
    const registry = this.#sheet.equipment.data();

    this.item.set(item);
    this.made.set({ quantity: registry === undefined || item === undefined ? 1 : (batchOf(registry, item) ?? 1) });
  };

  protected readonly work = async (): Promise<void> => {
    const { days } = WorkedSchema.parse(this.worked());

    await this.#characters.patch({ field: CharacterPatchField.WorkCrafting, days });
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
