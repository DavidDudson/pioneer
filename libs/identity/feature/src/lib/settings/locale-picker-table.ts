import type { LocaleFormat } from '@pioneer/frontier';
import { tableSchema } from '@pioneer/frontier/data';
import type { PickerSort, TableColumn } from '@pioneer/frontier/data';
import { Locale } from '@pioneer/shared/kernel';

/** One locale to pick: its name in itself, its name in English and how much of the UI is translated. */
export interface LocaleRow {
  readonly locale: Locale;
  readonly nativeName: string;
  readonly englishName: string;
  readonly coverage: number;
}

const PERCENT = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 0 });

/** A locale's messages: text, or groups of them. */
interface Messages {
  readonly [key: string]: string | Messages;
}

function isGroup(message: string | Messages): message is Messages {
  return message instanceof Object;
}

/** The dotted key of every message under `messages`, nested groups walked. */
function messageKeys(messages: Messages, prefix = ''): ReadonlyArray<string> {
  return Object.entries(messages).flatMap(([key, message]) =>
    isGroup(message) ? messageKeys(message, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

/** How much of the UI `target` translates, 0 to 1: the share of the `source` messages it has. A source with none is whole. */
export function translatedShare(source: Messages, target: Messages): number {
  const wanted = messageKeys(source);

  if (wanted.length === 0) {
    return 1;
  }

  const have = new Set(messageKeys(target));

  return wanted.filter((key) => have.has(key)).length / wanted.length;
}

/** Every locale as a row, the native name read by `Intl` so it needs no message of its own. */
export function localeRows(
  englishName: (locale: Locale) => string,
  coverage: (locale: Locale) => number,
): ReadonlyArray<LocaleRow> {
  return Object.values(Locale).map((locale) => ({
    locale,
    nativeName: new Intl.DisplayNames(locale, { type: 'language' }).of(locale) ?? locale,
    englishName: englishName(locale),
    coverage: coverage(locale),
  }));
}

/** What narrows and orders the locales: the typed search, the sort asked for, and the viewer's collation. */
export interface LocaleView {
  readonly query: string;
  readonly sort: PickerSort | undefined;
  readonly format: Pick<LocaleFormat, 'compareNames'>;
}

/** The locales whose names hold `query`, in the order asked for; the list is short, so the page holds it all. */
export function shownLocales(
  rows: ReadonlyArray<LocaleRow>,
  { query, sort, format }: LocaleView,
): ReadonlyArray<LocaleRow> {
  const typed = query.trim().toLowerCase();
  const matching = rows.filter((row) => `${row.nativeName} ${row.englishName}`.toLowerCase().includes(typed));

  if (sort === undefined) {
    return matching;
  }

  const direction = sort.descending ? -1 : 1;

  return matching.toSorted((left, right) => direction * compare(left, right, { column: sort.column, format }));
}

function compare(
  left: LocaleRow,
  right: LocaleRow,
  { column, format }: Pick<LocaleView, 'format'> & { readonly column: string },
): number {
  if (column === 'coverage') {
    return left.coverage - right.coverage;
  }

  return column === 'englishName'
    ? format.compareNames(left.englishName, right.englishName)
    : format.compareNames(left.nativeName, right.nativeName);
}

/** The columns of a locale picker: native name, English name and translation coverage. */
export function localeColumns(headers: {
  readonly native: string;
  readonly english: string;
  readonly coverage: string;
}): ReadonlyArray<TableColumn<LocaleRow>> {
  return tableSchema<LocaleRow>()
    .addText({ id: 'nativeName', header: headers.native, value: (row) => row.nativeName, width: 'md' })
    .addTag({ id: 'englishName', header: headers.english, value: (row) => ({ label: row.englishName }), width: 'md' })
    .addTag({
      id: 'coverage',
      header: headers.coverage,
      value: (row) => ({ label: PERCENT.format(row.coverage) }),
      width: 'sm',
    })
    .build();
}

/** What the picker stores for a row. */
export const localeValue = (row: LocaleRow): Locale => row.locale;

/** What the picker shows for the picked row. */
export const localeLabel = (row: LocaleRow): string => row.nativeName;
