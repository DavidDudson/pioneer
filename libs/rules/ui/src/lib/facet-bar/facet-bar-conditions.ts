import { FilterOperator } from '@pioneer/frontier';
import type { FilterCondition } from '@pioneer/frontier';
import { FacetType, FacetValue, RangeBound, SelectionKind } from '@pioneer/rules/sdk';
import type { FacetDefinition, FacetSelection, FilterState, RangeSelection, ValuesSelection } from '@pioneer/rules/sdk';

/** A range's bound as the bar shows it: in the unit the facet is shown in, so bulk's tenths read as 0.1. */
function shownBound(bound: RangeBound | undefined, scale: number): string {
  return bound === undefined ? '' : String(bound / scale);
}

function valueConditions(facet: FacetDefinition, { include, exclude }: ValuesSelection): Array<FilterCondition> {
  const field = facet.id;
  // A flag has no `is any of`: picking both yes and no keeps everything, so it has no chip.
  const takesAll = facet.type !== FacetType.Flag || include.length === 1;

  const included: Array<FilterCondition> =
    include.length === 0 || !takesAll
      ? []
      : [{ field, operator: include.length === 1 ? FilterOperator.Is : FilterOperator.IsAnyOf, values: include }];

  const excluded = exclude.map((value): FilterCondition => ({
    field,
    operator: FilterOperator.IsNot,
    values: [value],
  }));

  return [...included, ...excluded];
}

function rangeConditions(facet: FacetDefinition, { min, max }: RangeSelection): Array<FilterCondition> {
  const scale = facet.scale ?? 1;
  const field = facet.id;

  if (min === undefined && max === undefined) {
    return [];
  }

  const values = min === max ? [shownBound(min, scale)] : [shownBound(min, scale), shownBound(max, scale)];

  return [{ field, operator: min === max ? FilterOperator.Is : FilterOperator.Between, values }];
}

/** The filter bar's chips for `state`, in facet order: a facet's picked values are one chip, each exclusion its own. */
export function stateToConditions(state: FilterState, facets: ReadonlyArray<FacetDefinition>): Array<FilterCondition> {
  return facets.flatMap((facet) => {
    const selection = state.get(facet.id);

    if (selection === undefined) {
      return [];
    }

    return selection.kind === SelectionKind.Range
      ? rangeConditions(facet, selection)
      : valueConditions(facet, selection);
  });
}

function parsedValues(values: ReadonlyArray<string>): Array<FacetValue> {
  return values.flatMap((value) => {
    const parsed = FacetValue.safeParse(value);

    return parsed.success ? [parsed.data] : [];
  });
}

/** Values the chips include (`is`, `is any of`) and exclude (`is not`); excluding a value wins over including it. */
function valuesOf(mine: ReadonlyArray<FilterCondition>): ValuesSelection | undefined {
  const exclude = new Set(
    parsedValues(mine.filter(({ operator }) => operator === FilterOperator.IsNot).flatMap(({ values }) => values)),
  );

  const include = new Set(
    parsedValues(
      mine
        .filter(({ operator }) => operator === FilterOperator.Is || operator === FilterOperator.IsAnyOf)
        .flatMap(({ values }) => values),
    ).filter((value) => !exclude.has(value)),
  );

  return include.size === 0 && exclude.size === 0
    ? undefined
    : { kind: SelectionKind.Values, include: [...include].toSorted(), exclude: [...exclude].toSorted() };
}

function boundOf(text: string | undefined, scale: number): RangeBound | undefined {
  if (text === undefined || text === '' || Number.isNaN(Number(text))) {
    return undefined;
  }

  const parsed = RangeBound.safeParse(Math.round(Number(text) * scale));

  return parsed.success ? parsed.data : undefined;
}

/** The bounds the chips set, each chip tightening the last: the highest lowest bound and the lowest highest. */
function rangeOf(facet: FacetDefinition, mine: ReadonlyArray<FilterCondition>): RangeSelection | undefined {
  const scale = facet.scale ?? 1;
  const bounded = mine.filter(({ operator }) => operator === FilterOperator.Between || operator === FilterOperator.Is);

  const bounds = bounded.map(({ operator, values: [low, high] }) => {
    const lowest = boundOf(low, scale);

    return { lowest, highest: operator === FilterOperator.Between ? boundOf(high, scale) : lowest };
  });

  const lows = bounds.flatMap(({ lowest }) => (lowest === undefined ? [] : [lowest]));
  const highs = bounds.flatMap(({ highest }) => (highest === undefined ? [] : [highest]));
  const min = lows.length === 0 ? undefined : RangeBound.parse(Math.max(...lows));
  const max = highs.length === 0 ? undefined : RangeBound.parse(Math.min(...highs));

  return min === undefined && max === undefined ? undefined : { kind: SelectionKind.Range, min, max };
}

/**
 * The filter state the bar's chips mean. Chips of a field no facet has, and values or bounds that do not read, are
 * dropped, so an old or edited link still opens.
 */
export function conditionsToState(
  conditions: ReadonlyArray<FilterCondition>,
  facets: ReadonlyArray<FacetDefinition>,
): FilterState {
  const state = new Map<FacetDefinition['id'], FacetSelection>();

  for (const facet of facets) {
    const mine = conditions.filter(({ field }) => field === facet.id);
    const selection = facet.type === FacetType.Range ? rangeOf(facet, mine) : valuesOf(mine);

    if (selection !== undefined) {
      state.set(facet.id, selection);
    }
  }

  return state;
}
