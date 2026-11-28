import type { DeityDomain, DivineFont, RichText } from '@pioneer/rules/sdk';

import type { DeitySanctificationLine } from '../deity/deity-line';
import type { CommonFacts } from './common-facts';

/** What `DEITY_PROPERTIES` read from a deity: the common facts, which a deity gives no level or traits, and its own. */
export interface DeityFacts extends CommonFacts {
  /** Undefined when the deity sanctifies no one. */
  readonly sanctification: DeitySanctificationLine | undefined;
  /** The divine fonts a cleric of the deity gets; none for a philosophy. */
  readonly fonts: ReadonlyArray<DivineFont>;
  readonly domains: ReadonlyArray<DeityDomain>;
  /** Favoured weapons, by name. */
  readonly favoredWeapons: ReadonlyArray<string>;
  /** Divine skills, by name. */
  readonly skills: ReadonlyArray<string>;
  /** Its description, which holds its edicts and anathema. */
  readonly description: RichText;
}
