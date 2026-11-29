import { KeyItemFilterProperty } from '@pioneer/campaign/domain';
import { filterCodec, FilterKind } from '@pioneer/frontier';
import type { FilterCodec, FilterCondition, FilterField } from '@pioneer/frontier';
import type { FilterCondition as WireCondition } from '@pioneer/shared/kernel';

/** A character the party holds, as the holder filter offers it. */
export interface HolderChoice {
  readonly characterId: string;
  readonly name: string;
}

/** The holder field's id: a key item's holder is a character, or none while the party stash keeps it. */
const HOLDER = KeyItemFilterProperty.enum.holder;

/**
 * The key item filters as link text (`holder:<id>`, `holder:!` for the stash). A link names no labels or options, so
 * the field has none.
 */
export const KEY_ITEM_FILTER_CODEC: FilterCodec = filterCodec(() => [
  { id: HOLDER, label: '', kind: FilterKind.EntityRef },
]);

/** The holder field of the filter bar: the party's characters, by name. */
export function holderField(label: string, party: ReadonlyArray<HolderChoice>): FilterField {
  return {
    id: HOLDER,
    label,
    kind: FilterKind.EntityRef,
    options: party.map(({ characterId, name }) => ({ value: characterId, label: name })),
  };
}

/** The filter bar's chips as the server reads them: the same operators, under `property` rather than `field`. */
export function wireFilters(conditions: ReadonlyArray<FilterCondition>): ReadonlyArray<WireCondition> {
  return conditions.map(({ field, operator, values }) => ({ property: field, operator, values: [...values] }));
}
