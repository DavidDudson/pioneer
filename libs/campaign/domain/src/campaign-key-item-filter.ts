import { FilterKind, filtersParam } from '@pioneer/shared/kernel';
import type { FilterProperties } from '@pioneer/shared/kernel';
import * as z from 'zod';

/** The ids of the properties a campaign's key items can be filtered by. A typo in one fails to compile. */
export const KeyItemFilterProperty = z.enum(['holder']);

export type KeyItemFilterProperty = z.output<typeof KeyItemFilterProperty>;

/** The filterable key item properties. The holder is a character, and `isEmpty` on it is the party stash. */
export const KEY_ITEM_FILTER_PROPERTIES = {
  holder: FilterKind.EntityRef,
} as const satisfies FilterProperties<KeyItemFilterProperty>;

/** The conditions that narrow a campaign's key items, ANDead. Each is checked against `KEY_ITEM_FILTER_PROPERTIES`. */
export const KeyItemFilters = filtersParam(KEY_ITEM_FILTER_PROPERTIES);

export type KeyItemFilters = z.output<typeof KeyItemFilters>;
