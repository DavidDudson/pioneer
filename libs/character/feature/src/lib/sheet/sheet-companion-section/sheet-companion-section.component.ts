import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import type { CompanionId } from '@pioneer/character/domain';
import { Stack } from '@pioneer/frontier';
import { companionTiersFromFeats } from '@pioneer/rules/engine';
import { ContentKind, Level } from '@pioneer/rules/sdk';
import { CompanionCard } from '@pioneer/rules/ui';
import type { CompanionCardView } from '@pioneer/rules/ui';

import { CharacterCompanionStore } from '../../data/character-companion-store';
import { CharacterStore } from '../../data/character-store';
import { injectContentRegistry } from '../../data/content-registry-query';
import { PlayStore } from '../../data/play-store';
import { companionCardView, liveAnimalCompanions } from '../sheet-companion';
import { speciesOf, speciesOfCompanion, statisticsOfCompanion } from '../sheet-companions';

/** One companion card with the id that keys it. */
interface CompanionCardEntry {
  readonly id: CompanionId;
  readonly view: CompanionCardView;
}

/**
 * The Companion section of the Encounter tab: each animal companion the character has as a stat block, derived from
 * its master and species and never stored (ADR-0004, ADR-0080). It shows nothing while the character has none.
 */
@Component({
  selector: 'pio-sheet-companion-section',
  imports: [CompanionCard, Stack],
  templateUrl: './sheet-companion-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetCompanionSection {
  readonly #characters = inject(CharacterStore);
  readonly #companions = inject(CharacterCompanionStore);
  readonly #play = inject(PlayStore);
  readonly #transloco = inject(TranslocoService);
  readonly #registry = injectContentRegistry([ContentKind.CompanionSpecies]);

  /** The card of each live animal companion whose species the content still holds. */
  protected readonly cards = computed((): ReadonlyArray<CompanionCardEntry> => {
    const registry = this.#registry.data();
    const character = this.#characters.selected();
    const read = this.#companions.companions.data()?.companions;
    const table = registry?.proficiencyBonus();

    if (registry === undefined || character === undefined || read === undefined || table === undefined) {
      return [];
    }

    const species = speciesOf(registry);
    const tiers = companionTiersFromFeats(Object.values(character.document.build.choices));
    const master = { level: Level.parse(character.level), tiers };
    const play = this.#play.play.data()?.play.companions ?? {};

    return liveAnimalCompanions(read).flatMap((companion) => {
      const held = speciesOfCompanion(companion, species);

      return held === undefined
        ? []
        : [
            {
              id: companion.id,
              view: companionCardView({
                companion,
                species: held.name,
                statistics: statisticsOfCompanion(held, master, table),
                tiers,
                play,
                translate: (key, params) => this.#transloco.translate(key, params),
              }),
            },
          ];
    });
  });
}
