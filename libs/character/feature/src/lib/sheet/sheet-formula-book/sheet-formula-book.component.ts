import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { CharacterPatchField, costCoins } from '@pioneer/character/domain';
import {
  AsyncButton,
  Badge,
  Grid,
  injectTranslate,
  List,
  ListItem,
  LocaleFormat,
  Stack,
  Text,
} from '@pioneer/frontier';
import type { SelectOption } from '@pioneer/frontier';
import { ContentId } from '@pioneer/rules/sdk';
import type { Coin } from '@pioneer/rules/sdk';
import { coinCounts, OptionPicker } from '@pioneer/rules/ui';

import { CharacterStore } from '../../data/character-store';
import { COIN_MESSAGES } from '../inventory/coin-ledger/coin-messages';
import { craftingSkillOf } from '../sheet-crafting/sheet-crafting-options';
import { describeSaveError } from '../sheet-field';
import { SheetState } from '../sheet-state';
import { formulaCostOf, formulaOptions, formulaRows, SOURCE_MESSAGES, startingItems } from './sheet-formula-book-rows';

/** A formula as the template shows it, with the edits that archive or restore it. */
interface FormulaView {
  readonly item: string;
  readonly name: string;
  readonly source: string;
  readonly archived: boolean;
  readonly toggle: () => Promise<void>;
}

/** The formula book: the items the character can craft, formulas added by hand or bought, and the archived ones. */
@Component({
  selector: 'pio-sheet-formula-book',
  imports: [AsyncButton, Badge, Grid, List, ListItem, OptionPicker, Stack, Text, TranslocoPipe],
  templateUrl: './sheet-formula-book.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetFormulaBook {
  readonly #characters = inject(CharacterStore);
  readonly #sheet = inject(SheetState);
  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  /** Changes when the language changes or the messages load, so the words built below are read again. */
  readonly #messages = injectTranslate();

  /** The item to add or buy a formula for. */
  protected readonly item = signal<string | undefined>(undefined);

  readonly #views: Signal<ReadonlyArray<FormulaView>> = computed(() => {
    this.#messages();
    const character = this.#sheet.character();

    return character === undefined
      ? []
      : formulaRows(character, this.#sheet.equipment.data()).map((row) => ({
          item: row.item,
          name: row.name,
          source:
            row.feat === undefined
              ? this.#i18n.translate(SOURCE_MESSAGES[row.source])
              : this.#i18n.translate('character.sheet.formulaBook.source.featNamed', { feat: row.feat }),
          archived: row.archived,
          toggle: async () =>
            this.#set(row.archived ? CharacterPatchField.RestoreFormula : CharacterPatchField.ArchiveFormula, row.item),
        }));
  });

  protected readonly listed = computed(() => this.#views().filter(({ archived }) => !archived));
  protected readonly archived = computed(() => this.#views().filter(({ archived }) => archived));

  /** One entry while the book has archived formulas, none otherwise, for the template to loop over. */
  protected readonly archivedCount = computed(() => (this.archived().length > 0 ? [this.archived().length] : []));

  protected readonly options: Signal<ReadonlyArray<SelectOption<string>>> = computed(() => {
    const character = this.#sheet.character();
    const registry = this.#sheet.equipment.data();

    return character === undefined || registry === undefined ? [] : formulaOptions(character, registry);
  });

  /** What buying the picked item's formula costs, in coins; undefined with no item picked or none sold. */
  protected readonly price: Signal<string | undefined> = computed(() => {
    this.#messages();
    const registry = this.#sheet.equipment.data();
    const item = this.item();
    const cost = registry === undefined || item === undefined ? undefined : formulaCostOf(registry, item);

    return cost === undefined
      ? undefined
      : coinCounts(costCoins(cost))
          .map(({ coin, count }) => this.#amount(coin, count))
          .join(' ');
  });

  /** The level 0 formulas the basic crafter's book would add, none once the book has them all. */
  protected readonly starting = computed(() => {
    const character = this.#sheet.character();

    return character === undefined || craftingSkillOf(this.#sheet.picks.skills()) === undefined
      ? []
      : startingItems(character, this.#sheet.equipment.data());
  });

  /** One entry while the basic crafter's book has formulas to add, none otherwise, for the template to loop over. */
  protected readonly startOffer = computed(() => (this.starting().length > 0 ? [this.starting().length] : []));

  protected readonly startBook = async (): Promise<void> => {
    await this.#characters.patch({ field: CharacterPatchField.StartFormulas, items: this.starting() });
  };

  protected readonly add = async (): Promise<void> => {
    await this.#pick(CharacterPatchField.AddFormula);
  };

  protected readonly buy = async (): Promise<void> => {
    await this.#pick(CharacterPatchField.BuyFormula);
  };

  /** The price as a one-line list while there is one, for the template to loop over. */
  protected readonly priceLines = computed(() => {
    const price = this.price();

    return price === undefined ? [] : [price];
  });

  /** The server's reason (a conflict, coins that fall short), else the sheet's own wording. */
  protected readonly describeError = (error: Error): string => {
    const { key, params } = describeSaveError(error);

    return this.#i18n.translate(key, params);
  };

  async #pick(field: typeof CharacterPatchField.AddFormula | typeof CharacterPatchField.BuyFormula): Promise<void> {
    const item = this.item();

    if (item === undefined) {
      return;
    }

    await this.#characters.patch({ field, item: ContentId.parse(item) });
    this.item.set(undefined);
  }

  async #set(
    field: typeof CharacterPatchField.ArchiveFormula | typeof CharacterPatchField.RestoreFormula,
    item: string,
  ): Promise<void> {
    await this.#characters.patch({ field, item: ContentId.parse(item) });
  }

  #amount(coin: Coin, count: number): string {
    const name: string = this.#i18n.translate(COIN_MESSAGES[coin]);

    return this.#i18n.translate('character.sheet.inventory.ledger.amount', {
      amount: this.#format.number(count),
      coin: name,
    });
  }
}
