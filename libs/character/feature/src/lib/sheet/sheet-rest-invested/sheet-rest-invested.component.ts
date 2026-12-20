import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { INVENTORY_KINDS, INVESTED_MAX } from '@pioneer/character/domain';
import type { InventoryItemId } from '@pioneer/character/domain';
import { Stack, Text, ToggleButton } from '@pioneer/frontier';

import { CharacterStore } from '../../data/character-store';
import { injectContentRegistry } from '../../data/content-registry-query';
import type { RestLine } from '../sheet-rest';
import { investedLines, investedPicks, investedWith, restInvestables } from '../sheet-rest-invested';
import type { RestInvestable, StagedInvestment } from '../sheet-rest-invested';

/** What the staged items do: the items to leave invested, undefined while nothing changes, and the words for the preview. */
export interface InvestedChange {
  readonly picks: Array<InventoryItemId> | undefined;
  readonly lines: ReadonlyArray<RestLine>;
}

/**
 * The items daily preparations can invest (#689): a toggle per item, held back at the limit, staged for the preview and
 * not saved until daily preparations is confirmed. It lives only while daily preparations is chosen, so cancelling or
 * confirming drops what was staged.
 */
@Component({
  selector: 'pio-sheet-rest-invested',
  imports: [Stack, Text, ToggleButton, TranslocoPipe],
  templateUrl: './sheet-rest-invested.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetRestInvested {
  readonly #characters = inject(CharacterStore);
  /** Whether daily preparations is chosen; nothing shows, and nothing stays staged, until it is. */
  public readonly active = input(false);
  /** The items are read only while daily preparations is chosen: nothing shows before. */
  readonly #registry = injectContentRegistry(INVENTORY_KINDS, () => this.active());
  public readonly disabled = input(false);
  public readonly changed = output<InvestedChange>();

  protected readonly maximum = INVESTED_MAX;

  /** The changes staged so far, by item. */
  readonly #staged = signal<StagedInvestment>({});

  protected readonly items = computed((): ReadonlyArray<RestInvestable> => {
    const registry = this.#registry.data();
    const character = this.#characters.selected();

    return registry === undefined || character === undefined ? [] : restInvestables(character, registry);
  });

  /** Whether the toggles show: daily preparations is chosen and the character has items to invest. */
  protected readonly shown = computed((): boolean => this.active() && this.items().length > 0);

  /** How many items are invested once the staged changes apply. */
  protected readonly count = computed((): number => this.items().filter((item) => this.on(item)).length);

  public constructor() {
    effect(() => {
      if (!this.active()) {
        this.#staged.set({});
      }
    });

    effect(() => {
      this.changed.emit({
        picks: investedPicks(this.items(), this.#staged()),
        lines: investedLines(this.items(), this.#staged()),
      });
    });
  }

  protected readonly on = (item: RestInvestable): boolean => investedWith(item, this.#staged());

  /** Whether an item is held back: it is off and the limit is reached. */
  protected readonly full = (item: RestInvestable): boolean => !this.on(item) && this.count() >= this.maximum;

  /** Stages an item to be invested, or to come off, or takes back a change that leaves it as it is. */
  protected readonly stage = (item: RestInvestable, invested: boolean): void => {
    this.#staged.update(({ [item.id]: _replaced, ...rest }) =>
      item.invested === invested ? rest : { ...rest, [item.id]: invested },
    );
  };
}
