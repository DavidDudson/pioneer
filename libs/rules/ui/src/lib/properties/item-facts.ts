import type { Bulk, Price } from '@pioneer/rules/sdk';

import type { CommonFacts } from './common-facts';

/** What `ITEM_PROPERTIES` read from an item: the common facts and the ones only an item has. */
export interface ItemFacts extends CommonFacts {
  /** Undefined for an item with no price. */
  readonly price: Price | undefined;
  /** Undefined for a kit, whose Bulk is its contents'. */
  readonly bulk: Bulk | undefined;
}
