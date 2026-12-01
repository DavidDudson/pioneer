import { filterCodec, FilterKind } from '@pioneer/frontier';
import type { FilterCodec, FilterCondition, FilterField, FilterOption } from '@pioneer/frontier';
import {
  BOOK_TITLES,
  BookId,
  CommonFacet,
  FacetMessage,
  FacetType,
  FacetValue,
  FLAG_LABELS,
  UNKNOWN,
} from '@pioneer/rules/sdk';
import type { FacetCounts, FacetDefinition, FilterState } from '@pioneer/rules/sdk';

import { conditionsToState, stateToConditions } from './facet-bar-conditions';

const KINDS: Readonly<Record<FacetType, FilterKind>> = {
  [FacetType.Set]: FilterKind.Set,
  [FacetType.Range]: FilterKind.Range,
  [FacetType.Flag]: FilterKind.Flag,
};

/** Translates a message key. */
export type Translate = (key: string) => string;

/** A value as the bar names it: a message key for a closed set's value or a book, else the value as it is. */
function valueKey(facet: FacetDefinition, value: FacetValue): string | undefined {
  if (value === UNKNOWN) {
    return FacetMessage.Unknown;
  }

  if (facet.type === FacetType.Flag) {
    return FLAG_LABELS.get(value);
  }

  if (facet.id === CommonFacet.Book) {
    const book = BookId.safeParse(value);

    return book.success ? BOOK_TITLES.get(book.data) : undefined;
  }

  return facet.values?.get(value);
}

function valueLabel(facet: FacetDefinition, value: string, translate: Translate): string {
  const facetValue = FacetValue.safeParse(value);
  const key = facet.type === FacetType.Range || !facetValue.success ? undefined : valueKey(facet, facetValue.data);

  return key === undefined ? value : translate(key);
}

/**
 * The bar's fields for a list's facets: a field per facet with values to pick (or a chip on it, so it can be cleared),
 * a set or flag one with each value and how many entries picking it would leave. A value a chip names that the counts
 * lack is added with no count, so every chip's values are in its editor.
 */
export function facetBarFields(
  counts: ReadonlyArray<FacetCounts>,
  chips: ReadonlyArray<FilterCondition>,
  translate: Translate,
): ReadonlyArray<FilterField> {
  return counts.flatMap(({ facet, values }): Array<FilterField> => {
    const named = chips.filter(({ field }) => field === facet.id).flatMap((chip) => chip.values);

    if (values.length === 0 && named.length === 0) {
      return [];
    }

    const base = { id: facet.id, label: translate(facet.label), kind: KINDS[facet.type] };

    if (facet.type === FacetType.Range) {
      return [facet.scale === undefined ? base : { ...base, step: 1 / facet.scale }];
    }

    const listed = new Set<string>(values.map(({ value }) => value));

    const counted = values.map(({ value, count }): FilterOption => ({
      value,
      label: valueLabel(facet, value, translate),
      count,
    }));

    const hidden = [...new Set(named)].flatMap((value): Array<FilterOption> =>
      listed.has(value) ? [] : [{ value, label: valueLabel(facet, value, translate) }],
    );

    return [{ ...base, options: [...counted, ...hidden] }];
  });
}

/** A field per facet with no values: what a link's text is read against, since a link names no value labels. */
function stubs(facets: ReadonlyArray<FacetDefinition>): ReadonlyArray<FilterField> {
  return facets.map((facet) => ({ id: facet.id, label: facet.label, kind: KINDS[facet.type] }));
}

/** A list's filters as link text: `traits:fire~traits:!evil~level:1..5`, one param for the whole bar. */
export interface FacetLink {
  readonly toText: (state: FilterState) => string;
  readonly fromText: (text: string) => FilterState;
}

export function facetLink(facets: ReadonlyArray<FacetDefinition>): FacetLink {
  const codec: FilterCodec = filterCodec(() => stubs(facets));

  return {
    toText: (state) => codec.encode(stateToConditions(state, facets)),
    fromText: (text) => conditionsToState(codec.decode(text), facets),
  };
}
