import type { PropertyDescriptor } from '@pioneer/frontier/data';
import { FacetMessage, FacetType, FLAG_LABELS, leafFacetValues, UNKNOWN } from '@pioneer/rules/sdk';
import type { FacetDefinition, FacetLeaf, FacetValue } from '@pioneer/rules/sdk';

import { RulesPropertyKindId } from './rules-property-kinds';

/** What a table needs that a facet does not know: the property's own id, header, cell, width and so on. */
export type FromFacetOptions<TEntity, TId extends string> = Partial<
  Omit<PropertyDescriptor<TEntity>, 'value' | 'kind' | 'id'>
> & {
  /** The property's own id, not the facet's: a list names its properties itself. */
  readonly id: TId;
  /** The kind and value of a facet whose values come from content (traits, books), which has no labels to read. */
  readonly custom?: Pick<PropertyDescriptor<TEntity>, 'kind' | 'value'>;
};

/** A range facet's value in the unit it is shown in (bulk counts tenths), or `undefined` when the entry has none. */
function rangeValue(values: ReadonlyArray<FacetValue>, scale: number): number | undefined {
  const [first] = values;

  return first === undefined || first === UNKNOWN ? undefined : Number(first) / scale;
}

/** The message keys of a closed set's values, the unknown value included. */
function labelKeys(values: ReadonlyArray<FacetValue>, labels: ReadonlyMap<FacetValue, string>): ReadonlyArray<string> {
  return values.flatMap((value) => (value === UNKNOWN ? [FacetMessage.Unknown] : (labels.get(value) ?? [])));
}

/**
 * A property built from an sdk facet: its header, closed-set labels and scale come from the facet. `read` gives the
 * entity's leaves for it; a facet with no labels (traits, books) takes its kind and value from `options.custom`.
 */
export function fromFacet<TEntity, TId extends string>(
  facet: FacetDefinition,
  read: (entity: TEntity) => ReadonlyArray<FacetLeaf>,
  options: FromFacetOptions<TEntity, TId>,
): PropertyDescriptor<TEntity, unknown, TId> {
  const { custom, ...presentation } = options;
  const base = { label: facet.label, ...presentation };

  if (custom !== undefined) {
    return { ...base, ...custom };
  }

  if (facet.type === FacetType.Range) {
    const scale = facet.scale ?? 1;

    return {
      ...base,
      kind: RulesPropertyKindId.FacetNumber,
      value: (entity) => rangeValue(leafFacetValues(read(entity), facet.type), scale),
    };
  }

  const labels = facet.type === FacetType.Flag ? FLAG_LABELS : facet.values;

  if (labels === undefined) {
    throw new Error(`Facet "${facet.id}" has no labels: pass its kind and value as \`custom\`.`);
  }

  return {
    ...base,
    kind: RulesPropertyKindId.FacetLabels,
    value: (entity) => labelKeys(leafFacetValues(read(entity), facet.type), labels),
  };
}
