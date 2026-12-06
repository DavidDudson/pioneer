import { CharacterFilterProperty, CharacterSearch } from '@pioneer/character/domain';
import { filterCodec, FilterKind } from '@pioneer/frontier';
import type { FilterCodec, FilterCondition, FilterField, FilterOption } from '@pioneer/frontier';
import { FilterOperator as WireOperator } from '@pioneer/shared/kernel';
import type { FilterCondition as WireCondition } from '@pioneer/shared/kernel';

import type { CountedFacets, FieldPages } from './character-list-server';

/** Translates a message key (a field's label). */
type Label = (key: string) => string;

/** The headers of the filter bar's fields, spelled out in full so the key check sees them. */
const CharacterFieldMessage = {
  Level: 'character.list.columns.level',
  Class: 'character.list.columns.class',
  Ancestry: 'character.list.columns.ancestry',
} as const;

const { level: LEVEL, class: CLASS, ancestry: ANCESTRY } = CharacterFilterProperty.enum;

/** The ids of the fields whose values the server counts. */
type CountedField = typeof CLASS | typeof ANCESTRY;

/** The names of the classes and the ancestries by id, which the counted values are shown by. */
interface ValueNames {
  readonly class: ReadonlyMap<string, string>;
  readonly ancestry: ReadonlyMap<string, string>;
}

/** What the fields are made from: the counted values, the chips, the names and the fields whose next values load. */
export interface FieldInputs {
  readonly counted: CountedFacets;
  readonly conditions: ReadonlyArray<FilterCondition>;
  readonly names: ValueNames;
  readonly label: Label;
  /** The ids of the fields whose next values are on their way. */
  readonly loading: ReadonlySet<string>;
}

/** The values a field's conditions name, wherever they sit. */
function namedValues(conditions: ReadonlyArray<FilterCondition>, field: string): ReadonlyArray<string> {
  return conditions.filter((condition) => condition.field === field).flatMap(({ values }) => values);
}

/**
 * The options of a counted field: the values the server counted, and after them any value the chips name that it did
 * not give (an exclusion from a link, a value past the page loaded or with no characters left), with no count. So every
 * chip's values are in the editor, ticked, and can be unticked.
 */
function optionsOf(
  field: CountedField,
  names: ReadonlyMap<string, string>,
  inputs: FieldInputs,
): ReadonlyArray<FilterOption> {
  const page = inputs.counted.get(field);
  const nameOf = (value: string): string => names.get(value) ?? value;
  const counted = (page?.items ?? []).map(({ value, count }) => ({ value, label: nameOf(value), count }));
  const listed = new Set(counted.map(({ value }) => value));
  const hidden = [...new Set(namedValues(inputs.conditions, field))].filter((value) => !listed.has(value));

  return [...counted, ...hidden.map((value) => ({ value, label: nameOf(value) }))];
}

/** A field whose values the server counts, with the label it is shown under and the names of its values. */
interface CountedSpec {
  readonly id: CountedField;
  readonly label: string;
  readonly names: ReadonlyMap<string, string>;
}

function countedField({ id, label, names }: CountedSpec, inputs: FieldInputs): FilterField {
  const page = inputs.counted.get(id);

  return {
    id,
    label,
    kind: FilterKind.Set,
    options: optionsOf(id, names, inputs),
    hasMore: page !== undefined && page.items.length < page.total,
    loadingMore: inputs.loading.has(id),
  };
}

/** What a link's text is read against, which names no value labels: a field per property, with no values yet. */
function characterFieldStubs(label: Label): ReadonlyArray<FilterField> {
  return [
    { id: LEVEL, label: label(CharacterFieldMessage.Level), kind: FilterKind.Range },
    { id: CLASS, label: label(CharacterFieldMessage.Class), kind: FilterKind.Set },
    { id: ANCESTRY, label: label(CharacterFieldMessage.Ancestry), kind: FilterKind.Set },
  ];
}

/**
 * What the filter bar offers: the level as a range, and the class and the ancestry with the values the server counted.
 * A counted field asks for more through `hasMore` while the server has more than it gave.
 */
export function characterFilterFields(inputs: FieldInputs): ReadonlyArray<FilterField> {
  return [
    { id: LEVEL, label: inputs.label(CharacterFieldMessage.Level), kind: FilterKind.Range },
    countedField({ id: CLASS, label: inputs.label(CharacterFieldMessage.Class), names: inputs.names.class }, inputs),
    countedField(
      { id: ANCESTRY, label: inputs.label(CharacterFieldMessage.Ancestry), names: inputs.names.ancestry },
      inputs,
    ),
  ];
}

/** The filter text of the chips, which names fields by id, so it needs no labels to be read. */
export function characterFilterCodec(): FilterCodec {
  return filterCodec(() => characterFieldStubs((key) => key));
}

/** The ids of the fields that asked for more than their first page, while the server is still counting. */
export function loadingFields(pages: FieldPages, counting: boolean): ReadonlySet<string> {
  return new Set(counting ? [...pages].flatMap(([field, asked]) => (asked > 1 ? [field] : [])) : []);
}

/** One more page of values for `field`. */
export function morePages(pages: FieldPages, field: string): FieldPages {
  return new Map(pages).set(field, (pages.get(field) ?? 1) + 1);
}

/** Every field back at its first page of values. */
export function firstPages(pages: FieldPages): FieldPages {
  return new Map([...pages].map(([field]) => [field, 1]));
}

/** The chips as the server reads them: the same operators, under `property` rather than `field`. */
function wireChips(conditions: ReadonlyArray<FilterCondition>): Array<WireCondition> {
  return conditions.map(({ field, operator, values }) => ({ property: field, operator, values: [...values] }));
}

/** The chips and the words in the name search as the server's conditions; empty words make none. */
export function wireCharacterFilters(conditions: ReadonlyArray<FilterCondition>, search: string): Array<WireCondition> {
  const words = CharacterSearch.safeParse(search);

  return [
    ...wireChips(conditions),
    ...(words.success
      ? [{ property: CharacterFilterProperty.enum.name, operator: WireOperator.Contains, values: [words.data] }]
      : []),
  ];
}

/** Whether a chip or the words narrow the list. */
export function isNarrowed(conditions: ReadonlyArray<FilterCondition>, search: string): boolean {
  return conditions.length > 0 || CharacterSearch.safeParse(search).success;
}
