import type {
  AreaValue,
  CastActions,
  DefenseValue,
  DurationValue,
  MagicTradition,
  RangeBand,
  Rarity,
  TargetValue,
} from '@pioneer/rules/sdk';

import type { CommonFacts } from './common-facts';

/** What `SPELL_PROPERTIES` read from a spell: the common facts, which a spell gives no level, and its own. */
export interface SpellFacts extends CommonFacts {
  readonly rank: number;
  readonly cantrip: boolean;
  /** The rank a slot casts it at when that is above its own (a cantrip's is half the level); undefined if none. */
  readonly heightenedTo: number | undefined;
  readonly traditions: ReadonlyArray<MagicTradition>;
  readonly rarity: Rarity;
  readonly cast: ReadonlyArray<CastActions>;
  readonly range: ReadonlyArray<RangeBand>;
  readonly area: AreaValue;
  readonly targets: ReadonlyArray<TargetValue>;
  /** What it is rolled against: an attack or a save, or none. */
  readonly defense: ReadonlyArray<DefenseValue>;
  readonly duration: ReadonlyArray<DurationValue>;
}
