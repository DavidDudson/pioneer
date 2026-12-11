import type { OwnedCharacter } from '@pioneer/campaign/domain';
import type { Character } from '@pioneer/character/domain';
import { CHARACTER_PROPERTIES, CharacterPropertyId } from '@pioneer/character/feature';
import type { LocaleFormat } from '@pioneer/frontier';
import { tableFromProperties } from '@pioneer/frontier/data';
import type { PickerSort, PropertyDescriptor, TableColumn, TableFromPropertiesOptions } from '@pioneer/frontier/data';

/** One character to attach, with its ancestry and class named; empty while the content loads or the slot is unpicked. */
export interface AttachRow {
  readonly characterId: string;
  readonly name: string;
  readonly ancestry: string;
  readonly class: string;
  readonly level: number;
}

/** The rows of `characters`, their ancestry and class named by `nameOf`. */
export function attachRows(
  characters: ReadonlyArray<OwnedCharacter>,
  nameOf: (id: string | undefined) => string,
): ReadonlyArray<AttachRow> {
  return characters.map((character) => ({
    characterId: character.characterId,
    name: character.name,
    ancestry: nameOf(character.ancestry),
    class: nameOf(character.class),
    level: character.level,
  }));
}

/** How a column orders two rows. */
type ColumnOrder = (left: AttachRow, right: AttachRow) => number;

/** The orders of the columns that sort: text by the locale's collation, the level by number. */
function columnOrders(format: Pick<LocaleFormat, 'compareNames'>): ReadonlyMap<string, ColumnOrder> {
  return new Map<string, ColumnOrder>([
    ['name', (left, right) => format.compareNames(left.name, right.name)],
    ['ancestry', (left, right) => format.compareNames(left.ancestry, right.ancestry)],
    ['class', (left, right) => format.compareNames(left.class, right.class)],
    ['level', (left, right) => left.level - right.level],
  ]);
}

/** What narrows and orders the rows: the typed search, the sort asked for, and the viewer's collation. */
export interface AttachView {
  readonly query: string;
  readonly sort: PickerSort | undefined;
  readonly format: Pick<LocaleFormat, 'compareNames'>;
}

/** The rows whose name, ancestry or class hold `query`, in the order asked for, then by name. */
export function shownAttachRows(
  rows: ReadonlyArray<AttachRow>,
  { query, sort, format }: AttachView,
): ReadonlyArray<AttachRow> {
  const needle = query.trim().toLocaleLowerCase();

  const matching = rows.filter((row) =>
    `${row.name} ${row.ancestry} ${row.class}`.toLocaleLowerCase().includes(needle),
  );

  const orderOf = columnOrders(format).get(sort?.column ?? '');

  if (sort === undefined || orderOf === undefined) {
    return matching;
  }

  return matching.toSorted(
    (left, right) => (orderOf(left, right) || format.compareNames(left.name, right.name)) * (sort.descending ? -1 : 1),
  );
}

/** The character properties the picker lists, in order. */
const ATTACH_COLUMNS = [
  CharacterPropertyId.Name,
  CharacterPropertyId.Ancestry,
  CharacterPropertyId.Class,
  CharacterPropertyId.Level,
] as const;

type AttachColumnId = (typeof ATTACH_COLUMNS)[number];

/** What each listed property reads from a row; the row names its ancestry and class already. */
const ATTACH_VALUES: Record<AttachColumnId, (row: AttachRow) => string | number> = {
  [CharacterPropertyId.Name]: (row) => row.name,
  [CharacterPropertyId.Ancestry]: (row) => row.ancestry,
  [CharacterPropertyId.Class]: (row) => row.class,
  [CharacterPropertyId.Level]: (row) => row.level,
};

/** A character property read from a picker row: the same header, kind and width, the value the row holds, and sorting by name. */
function attachProperty(
  property: PropertyDescriptor<Character, unknown, CharacterPropertyId>,
  id: AttachColumnId,
): PropertyDescriptor<AttachRow, unknown, CharacterPropertyId> {
  const attach: PropertyDescriptor<AttachRow, unknown, CharacterPropertyId> = {
    id: property.id,
    label: property.label,
    kind: property.kind,
    value: ATTACH_VALUES[id],
    // The rows hold names, so every column orders, unlike the server-sorted list.
    sortable: true,
  };

  return property.width === undefined ? attach : { ...attach, width: property.width };
}

/** The properties of `CHARACTER_PROPERTIES` the picker lists, read from its rows. */
const ATTACH_PROPERTIES: ReadonlyArray<PropertyDescriptor<AttachRow, unknown, CharacterPropertyId>> =
  ATTACH_COLUMNS.map((id) => {
    const property = CHARACTER_PROPERTIES.find((candidate) => candidate.id === id);

    if (property === undefined) {
      throw new Error(`No character property "${id}".`);
    }

    return attachProperty(property, id);
  });

/** The columns of the attach picker: the character's name, ancestry, class and level, from the character properties. */
export function attachColumns(options: TableFromPropertiesOptions): ReadonlyArray<TableColumn<AttachRow>> {
  return tableFromProperties(ATTACH_PROPERTIES, ATTACH_COLUMNS, options).build();
}

export const attachValue = (row: AttachRow): string => row.characterId;
export const attachLabel = (row: AttachRow): string => row.name;
