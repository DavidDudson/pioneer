import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { BadgeTone, Diamond, Glyph } from '@pioneer/frontier';
import { Proficiency } from '@pioneer/rules/sdk';

import { PROFICIENCY_LETTERS, PROFICIENCY_NAMES } from './proficiency-rank-messages';

/** A rank's colour: neutral for untrained, then up the tiers. */
const PROFICIENCY_TONES = {
  [Proficiency.Untrained]: BadgeTone.Neutral,
  [Proficiency.Trained]: BadgeTone.Info,
  [Proficiency.Expert]: BadgeTone.Success,
  [Proficiency.Master]: BadgeTone.Accent,
  [Proficiency.Legendary]: BadgeTone.Warning,
} as const satisfies Readonly<Record<Proficiency, BadgeTone>>;

/**
 * A proficiency rank as its letter in a diamond (U, T, E, M, L), with the rank's name read out in its place, so assistive tech says
 * "Trained" where the sheet shows "T".
 *
 * ```html
 * <pio-proficiency-rank [rank]="rank" />
 * ```
 */
@Component({
  selector: 'pio-proficiency-rank',
  imports: [Diamond, Glyph, TranslocoPipe],
  templateUrl: './proficiency-rank.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProficiencyRankView {
  /** Undefined for a statistic with no rank: nothing is shown. */
  public readonly rank = input<Proficiency | undefined>();

  protected readonly shown = computed(() => {
    const rank = this.rank();

    return rank === undefined
      ? undefined
      : { letter: PROFICIENCY_LETTERS[rank], name: PROFICIENCY_NAMES[rank], tone: PROFICIENCY_TONES[rank] };
  });
}
