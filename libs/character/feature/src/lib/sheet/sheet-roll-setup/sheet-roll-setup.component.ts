import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  Alert,
  Button,
  ButtonVariant,
  Disclosure,
  LocaleFormat,
  Size,
  Stack,
  Text,
  ToggleButton,
} from '@pioneer/frontier';
import { RollFeatChoice, RollToggles } from '@pioneer/play/ui';
import type { RollToggleChange, RollToggleView } from '@pioneer/play/ui';
import { RuleId } from '@pioneer/rules/engine';
import { Slug, StatisticKind, Trait } from '@pioneer/rules/sdk';
import { BreakdownView, conditionalLineText, numberStyle } from '@pioneer/rules/ui';
import type { ConditionWords } from '@pioneer/rules/ui';

import { SheetRolls } from '../sheet-rolls';
import { SheetState } from '../sheet-state';

/** What the choices so far leave the check at, and the toggles to change them with, already worded. */
interface SetupDisplay {
  readonly name: string;
  readonly modifier: string;
  readonly situations: ReadonlyArray<RollToggleView>;
  readonly remembered: ReadonlyArray<RollToggleView>;
  /** The traits a source may carry that a line reads, each on while the roll is made against it. */
  readonly against: ReadonlyArray<RollToggleView>;
  /** The spellshape feats the character holds, each on while applied to the cast. */
  readonly castFeats: ReadonlyArray<RollToggleView>;
  /** The finisher feats the character holds, the one the Strike is made as on. */
  readonly finishers: ReadonlyArray<RollToggleView>;
}

/**
 * A check being set up before it is rolled (#340), in the header: the situations that would add to this roll (+1
 * against undead, a second attack's penalty) and the toggles the character keeps (rage), each a button. The modifier
 * and the breakdown under it follow what is on. Rolling takes the choices with it; the situations count for that
 * roll only, while a kept toggle stays as it was left.
 */
@Component({
  selector: 'pio-sheet-roll-setup',
  imports: [
    Alert,
    BreakdownView,
    Button,
    Disclosure,
    RollFeatChoice,
    RollToggles,
    Stack,
    Text,
    ToggleButton,
    TranslocoPipe,
  ],
  templateUrl: './sheet-roll-setup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetRollSetup {
  protected readonly rolls = inject(SheetRolls);
  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  readonly #sheet = inject(SheetState);
  protected readonly entryNames = this.#sheet.picks.entryNames;
  protected readonly originNames = this.#sheet.originNames;
  protected readonly kind = StatisticKind.Check;
  protected readonly secondary = ButtonVariant.Secondary;
  protected readonly small = Size.Sm;

  protected readonly display = computed((): SetupDisplay | undefined => {
    const setup = this.rolls.setup();

    if (setup === undefined) {
      return undefined;
    }

    const words: ConditionWords = {
      i18n: this.#i18n,
      format: this.#format,
      names: { entries: this.entryNames() },
    };

    return {
      name: setup.name,
      modifier: this.#format.number(setup.statistic.total, numberStyle(this.kind)),
      situations: setup.conditional.map((line): RollToggleView => ({
        id: line.modifier.id,
        text: conditionalLineText(line, words),
        on: setup.chosen.has(line.modifier.id),
      })),
      against: setup.sourceTraits.map((trait): RollToggleView => ({
        id: trait,
        text: trait,
        on: setup.against.has(trait),
      })),
      castFeats: setup.castFeats.map(({ slug, id }): RollToggleView => ({
        id: slug,
        text: words.names.entries.get(id) ?? slug,
        on: setup.applied.has(slug),
      })),
      finishers: setup.finishers.map(({ slug, id }): RollToggleView => ({
        id: slug,
        text: words.names.entries.get(id) ?? slug,
        on: setup.finisher === slug,
      })),
      remembered: setup.toggles.map(({ key, origin, on }): RollToggleView => ({
        id: key,
        text: words.names.entries.get(origin.entry) ?? origin.entry,
        on,
      })),
    };
  });

  protected chooseSituation({ id, on }: RollToggleChange): void {
    this.rolls.choose(RuleId.parse(id), on);
  }

  protected chooseTrait({ id, on }: RollToggleChange): void {
    this.rolls.against(Trait.parse(id), on);
  }

  protected chooseCastFeat({ id, on }: RollToggleChange): void {
    this.rolls.applyCastFeat(Slug.parse(id), on);
  }

  protected chooseFinisher({ id, on }: RollToggleChange): void {
    this.rolls.finishWith(on ? Slug.parse(id) : undefined);
  }

  protected async flipToggle({ id, on }: RollToggleChange): Promise<void> {
    const slot = this.rolls.setup()?.toggles.find(({ key }) => key === id);

    if (slot !== undefined) {
      await this.rolls.toggle(slot, on);
    }
  }
}
