import type { PropertyDescriptor } from '@pioneer/frontier/data';
import { FacetMessage, FacetType, FLAG_LABELS, leafFacetValues, UNKNOWN } from '@pioneer/rules/sdk';
import type { FacetDefinition, FacetLeaf, FacetValue } from '@pioneer/rules/sdk';

import { FacetLabelsCell } from './cells/facet-labels-cell.component';
import { RulesPropertyKindId } from './rules-property-kinds';

/** What a table needs that a facet does not know: the property's own id, header, cell, width and so on. */
export type FromFacetOptions<TEntity> = Partial<Omit<PropertyDescriptor<TEntity>, 'value' | 'kind'>> & {
  /** The kind and value of a facet whose values come from content (traits, books), which has no labels to read. */
  readonly open?: Pick<PropertyDescriptor<TEntity>, 'kind' | 'value'>;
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
 * A property built from an sdk facet, so its header, closed-set labels, scale and kind are not typed again. `read`
 * gives the leaves the entity has for the facet (`FacetLeaf`, as `FacetDefinition.derive` does), and the facet's type
 * and labels decide the rest: a closed set or a flag shows its labels, a range is a number in the unit shown.
 *
 * `options` sets what a table needs that a facet does not know (width, code, a cell), and may rename the property.
 * A facet whose values come from content has no labels, so it takes its kind and value from `options.open`.
 * A property with no facet is a plain `PropertyDescriptor` in the same list.
 */
export function fromFacet<TEntity>(
  facet: FacetDefinition,
  read: (entity: TEntity) => ReadonlyArray<FacetLeaf>,
  options: FromFacetOptions<TEntity> = {},
): PropertyDescriptor<TEntity> {
  const { open, ...presentation } = options;
  const base = { id: facet.id, label: facet.label, ...presentation };

  if (open !== undefined) {
    return { ...base, ...open };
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
    throw new Error(`Facet "${facet.id}" has no labels: pass its kind and value as \`open\`.`);
  }

  return {
    ...base,
    kind: RulesPropertyKindId.FacetLabels,
    value: (entity) => labelKeys(leafFacetValues(read(entity), facet.type), labels),
    cell: base.cell ?? FacetLabelsCell,
  };
}
