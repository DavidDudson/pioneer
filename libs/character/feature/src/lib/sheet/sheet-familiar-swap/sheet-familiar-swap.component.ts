import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PlayCommandField, UseCountKey } from '@pioneer/character/domain';
import { ChoiceValue } from '@pioneer/rules/rule-elements';
import { SlotKey } from '@pioneer/rules/sdk';
import { FamiliarSwap } from '@pioneer/rules/ui';
import type { SwapFamiliarAbility } from '@pioneer/rules/ui';

import { CharacterCompanionStore } from '../../data/character-companion-store';
import { CharacterStore } from '../../data/character-store';
import { PlayStore } from '../../data/play-store';
import { liveFamiliar } from '../sheet-familiar';
import { familiarSwapRead } from '../sheet-familiar-swap';
import type { FamiliarSwapRead } from '../sheet-familiar-swap';
import { sheetSlotContent } from '../sheet-slot-content';
import { SheetState } from '../sheet-state';

const NOTHING: FamiliarSwapRead = { swaps: [], spent: false, use: undefined };

/**
 * Versatile Form on the sheet: once a day the master changes one of the familiar's abilities. The change spends the
 * ability's use, which daily preparations give back, then fills the slot; the use is given back if the slot is refused.
 */
@Component({
  selector: 'pio-sheet-familiar-swap',
  imports: [FamiliarSwap],
  templateUrl: './sheet-familiar-swap.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetFamiliarSwap {
  readonly #state = inject(SheetState);
  readonly #characters = inject(CharacterStore);
  readonly #companions = inject(CharacterCompanionStore);
  readonly #play = inject(PlayStore);

  protected readonly read = computed((): FamiliarSwapRead => {
    const registry = this.#state.engine();
    const character = this.#state.character();
    const play = this.#play.play.data()?.play;
    const familiar = liveFamiliar(this.#companions.companions.data()?.companions ?? []);

    if (registry === undefined || character === undefined || play === undefined || familiar === undefined) {
      return NOTHING;
    }

    return familiarSwapRead(
      { registry, character, spent: play.resources },
      sheetSlotContent(registry),
      familiar.form.kind,
    );
  });

  protected readonly swap: SwapFamiliarAbility = async (slot, selection) => {
    const { use } = this.read();

    if (use === undefined) {
      return;
    }

    const key = UseCountKey.parse(use);
    await this.#play.send({ field: PlayCommandField.SpendUse, use: key });

    try {
      await this.#characters.selectSlot(SlotKey.parse(slot), ChoiceValue.parse(selection));
    } catch (error) {
      await this.#play.send({ field: PlayCommandField.RefundUse, use: key }).catch(() => undefined);
      throw error;
    }
  };
}
