import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import type { CompanionId } from '@pioneer/character/domain';
import { injectTranslate, List, ListItem, Stack, Text } from '@pioneer/frontier';
import { DiceExpressionText, parseDiceExpression } from '@pioneer/rules/dice';
import { companionTiersFromFeats } from '@pioneer/rules/engine';
import type { PositioningLine } from '@pioneer/rules/engine';
import { ContentKind, Level } from '@pioneer/rules/sdk';
import type { HitPoints } from '@pioneer/rules/sdk';
import { CompanionCard } from '@pioneer/rules/ui';
import type { CompanionCardCheck, CompanionCardDamage, CompanionCardView } from '@pioneer/rules/ui';

import { CharacterCompanionStore } from '../../data/character-companion-store';
import { CharacterStore } from '../../data/character-store';
import { injectContentRegistry } from '../../data/content-registry-query';
import { PlayStore } from '../../data/play-store';
import { companionCardView, liveAnimalCompanions } from '../sheet-companion';
import { speciesOf, speciesOfCompanion, statisticsOfCompanion } from '../sheet-companions';
import {
  CompanionControlsKind,
  SheetFamiliarControls,
} from '../sheet-familiar-controls/sheet-familiar-controls.component';
import { sheetPositioning } from '../sheet-positioning';
import { SheetRolls } from '../sheet-rolls';
import { SheetState } from '../sheet-state';

/** One companion card with the id that keys it. */
interface CompanionCardEntry {
  readonly id: CompanionId;
  /** The most Hit Points it has. */
  readonly maxHitPoints: HitPoints;
  readonly view: CompanionCardView;
}

/**
 * The Companion section of the Encounter tab: each animal companion the character has as a stat block, derived from
 * its master and species and never stored (ADR-0004, ADR-0080). It shows nothing while the character has none.
 */
@Component({
  selector: 'pio-sheet-companion-section',
  imports: [CompanionCard, List, ListItem, SheetFamiliarControls, Stack, Text, TranslocoPipe],
  templateUrl: './sheet-companion-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetCompanionSection {
  readonly #characters = inject(CharacterStore);
  readonly #companions = inject(CharacterCompanionStore);
  readonly #play = inject(PlayStore);
  readonly #translate = injectTranslate();
  readonly #rolls = inject(SheetRolls);
  readonly #sheet = inject(SheetState);
  readonly #registry = injectContentRegistry([ContentKind.CompanionSpecies]);

  protected readonly Kind = CompanionControlsKind;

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
    const translate = this.#translate();

    return liveAnimalCompanions(read).flatMap((companion) => {
      const held = speciesOfCompanion(companion, species);
      const statistics = held === undefined ? undefined : statisticsOfCompanion(held, master, table);

      return held === undefined || statistics === undefined
        ? []
        : [
            {
              id: companion.id,
              maxHitPoints: statistics.hitPoints.total,
              view: companionCardView({
                companion,
                species: held.name,
                statistics,
                tiers,
                play,
                translate,
              }),
            },
          ];
    });
  });

  /** What the Support Benefits in play change about flanking, reactions and latching; none when no companion is supporting. */
  protected readonly positioning = computed((): ReadonlyArray<PositioningLine> => {
    const registry = this.#sheet.engine();
    const character = this.#sheet.character();

    return registry === undefined || character === undefined ? [] : sheetPositioning(registry, character);
  });

  /** Rolls a skill or an attack: one d20 plus its modifier, on the dice overlay like the character's own. */
  protected roll({ name, modifier, sources }: CompanionCardCheck): void {
    this.#rolls.rollFlat(name, modifier, sources);
  }

  /** Rolls the damage of an attack; dice the expression cannot be read as are not rolled. */
  protected rollDamage({ name, expression, sources }: CompanionCardDamage): void {
    const outcome = parseDiceExpression(DiceExpressionText.parse(expression));

    if (outcome.ok) {
      this.#rolls.rollDamage(name, outcome.expression, sources);
    }
  }
}
