import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { RankBadge } from '../../picker-cells/rank-badge/rank-badge.component';
import type { SpellFacts } from '../spell-facts';

/** What the rank cell reads of a spell. */
export type RankedSpell = Pick<SpellFacts, 'rank' | 'cantrip' | 'heightenedTo'>;

/**
 * A spell's rank as a badge: "3rd rank", "Cantrip", or "1st rank, heightened to 3rd".
 *
 * ```html
 * <pio-spell-rank-cell [entity]="spell" />
 * ```
 */
@Component({
  selector: 'pio-spell-rank-cell',
  imports: [RankBadge],
  templateUrl: './spell-rank-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpellRankCell {
  public readonly entity = input.required<RankedSpell>();
}
