import { Locale } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { localeRows, shownLocales, translatedShare } from './locale-picker-table';

const COLLATOR = new Intl.Collator('en', { sensitivity: 'base' });
const FORMAT = { compareNames: (left: string, right: string): number => COLLATOR.compare(left, right) };

const rows = localeRows(
  (locale) => `English name of ${locale}`,
  () => 1,
);

describe(shownLocales, () => {
  it('lists every locale when nothing is typed', () => {
    expect(shownLocales(rows, { query: '  ', sort: undefined, format: FORMAT })).toStrictEqual(rows);
  });

  it('matches the native or the English name, ignoring case', () => {
    expect(shownLocales(rows, { query: 'ENGLISH NAME', sort: undefined, format: FORMAT })).toStrictEqual(rows);
    expect(
      shownLocales(rows, { query: 'english', sort: undefined, format: FORMAT }).map((row) => row.locale),
    ).toContain(Locale.English);
  });

  it('is empty when nothing matches', () => {
    expect(shownLocales(rows, { query: 'no such language', sort: undefined, format: FORMAT })).toStrictEqual([]);
  });

  it('orders by the named column, descending when asked', () => {
    const ascending = shownLocales(rows, {
      query: '',
      sort: { column: 'englishName', descending: false },
      format: FORMAT,
    });

    const descending = shownLocales(rows, {
      query: '',
      sort: { column: 'englishName', descending: true },
      format: FORMAT,
    });

    expect(descending.map((row) => row.locale)).toStrictEqual(ascending.map((row) => row.locale).toReversed());
  });
});

describe(localeRows, () => {
  it('reads the native name from Intl and the coverage from the function given', () => {
    const [english] = rows;
    expect(english?.locale).toBe(Locale.English);
    expect(english?.nativeName).toBe('English');
    expect(english?.coverage).toBe(1);
  });
});

describe(translatedShare, () => {
  const source = { title: 'T', group: { first: 'F', second: 'S' }, last: 'L' };

  it('is whole for the source itself', () => {
    expect(translatedShare(source, source)).toBe(1);
  });

  it('counts the nested messages the target has', () => {
    expect(translatedShare(source, { title: 'Tî', group: { first: 'Fî' } })).toBe(0.5);
  });

  it('ignores messages the source lacks', () => {
    expect(translatedShare(source, { ...source, extra: 'X' })).toBe(1);
  });

  it('is nothing for a locale not loaded', () => {
    expect(translatedShare(source, {})).toBe(0);
  });
});
