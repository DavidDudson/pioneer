import { FilterKind } from '@pioneer/frontier';
import type { FilterCondition, FilterField, FilterOption } from '@pioneer/frontier';
import { FacetType } from '@pioneer/rules/sdk';
import type { FacetDefinition, FacetId } from '@pioneer/rules/sdk';
import type { FacetCount } from '@pioneer/shared/kernel';

/** Translates a message key (a facet's label). */
export type Label = (key: string) => string;

/** The name a facet's value is shown by: its own label where the facet has a closed set, the value otherwise. */
export type ValueLabel = (facet: FacetDefinition, value: string) => string;

const KINDS: Readonly<Record<FacetType, FilterKind>> = {
  [FacetType.Set]: FilterKind.Set,
  [FacetType.Range]: FilterKind.Range,
  [FacetType.Flag]: FilterKind.Flag,
};

/** Whether a facet has values to count and list: a set or a flag, not a range. */
export function hasValues(facet: FacetDefinition): boolean {
  return facet.type !== FacetType.Range;
}

/** A field per facet with no values yet: what a link's text is read against, since a link names no value labels. */
export function facetFields(facets: ReadonlyArray<FacetDefinition>, label: Label): ReadonlyArray<FilterField> {
  return facets.map((facet) => ({ id: facet.id, label: label(facet.label), kind: KINDS[facet.type] }));
}

/** The values the server has counted for a facet, in the order it gave them, and whether it has more. */
export interface CountedValues {
  readonly items: ReadonlyArray<FacetCount>;
  readonly total: number;
}

/** The values a facet's conditions name, wherever they sit. */
function namedValues(conditions: ReadonlyArray<FilterCondition>, facet: FacetId): ReadonlyArray<string> {
  return conditions.filter(({ field }) => field === facet).flatMap(({ values }) => values);
}

/** What the fields are made from besides the facets: the counted values, the chips, the labels and the loading fields. */
export interface FieldInputs {
  /** The values counted, by facet id. */
  readonly counted: ReadonlyMap<string, CountedValues>;
  /** The filter bar's chips. */
  readonly conditions: ReadonlyArray<FilterCondition>;
  readonly labels: { readonly facet: Label; readonly value: ValueLabel };
  /** The ids of the fields whose next values are on their way. */
  readonly loading: ReadonlySet<string>;
}

/**
 * The options of a set or flag field: the values the server counted, and after them any value the filters name that it
 * did not give (an exclusion from a link, a value past the page loaded or with no entries left), with no count. So
 * every chip's values are in the editor, ticked, and can be unticked.
 */
function optionsOf(facet: FacetDefinition, inputs: FieldInputs): ReadonlyArray<FilterOption> {
  const label = inputs.labels.value;
  const counted = inputs.counted.get(facet.id)?.items ?? [];
  const options = counted.map(({ value, count }) => ({ value, label: label(facet, value), count }));

  const listed = new Set(options.map(({ value }) => value));

  const hidden = [...new Set(namedValues(inputs.conditions, facet.id))].filter((value) => !listed.has(value));

  return [...options, ...hidden.map((value) => ({ value, label: label(facet, value) }))];
}

/**
 * What the filter bar offers for a list's facets: a field per facet, a set or flag one with the values the server
 * counted. A field asks for more through `hasMore` while the server has more than it gave, and `loadingMore` while
 * those are on their way.
 */
export function filterFields(facets: ReadonlyArray<FacetDefinition>, inputs: FieldInputs): ReadonlyArray<FilterField> {
  return facets.map((facet) => {
    const base = { id: facet.id, label: inputs.labels.facet(facet.label), kind: KINDS[facet.type] };

    if (!hasValues(facet)) {
      return base;
    }

    const values = inputs.counted.get(facet.id);

    return {
      ...base,
      options: optionsOf(facet, inputs),
      hasMore: values !== undefined && values.items.length < values.total,
      loadingMore: inputs.loading.has(facet.id),
    };
  });
}
