import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { LocaleFormat } from '@pioneer/frontier';
import { Locale } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { localeRows, shownLocales } from './locale-picker-table';

/** Tags with no catalog, so only the `Intl` collation is under test. */
const TAGS = ['de', 'ar', 'ja'] as const;

function formatIn(tag: string): LocaleFormat {
  TestBed.configureTestingModule({
    imports: [
      TranslocoTestingModule.forRoot({
        langs: { en: {}, [tag]: {} },
        translocoConfig: { availableLangs: ['en', tag], defaultLang: tag },
      }),
    ],
  });

  const format = TestBed.inject(LocaleFormat);
  TestBed.inject(TranslocoService).setActiveLang(tag);

  return format;
}

/** Names a code-unit sort puts in another order than the locales do: an umlaut sorts with its base letter. */
const NAMES = new Map([
  [Locale.English, 'Zebra'],
  [Locale.German, 'Ärger'],
  [Locale.French, 'Apfel'],
]);

describe.each(TAGS)('shownLocales under %s', (tag) => {
  const rows = localeRows(
    (locale) => NAMES.get(locale) ?? '',
    () => 1,
  );

  it('orders the English names the way the locale collates them', () => {
    const shown = shownLocales(rows, {
      query: '',
      sort: { column: 'englishName', descending: false },
      format: formatIn(tag),
    });

    expect(shown.map((row) => row.englishName)).toStrictEqual(['Apfel', 'Ärger', 'Zebra']);
  });

  it('reverses that order when sorted descending', () => {
    const shown = shownLocales(rows, {
      query: '',
      sort: { column: 'englishName', descending: true },
      format: formatIn(tag),
    });

    expect(shown.map((row) => row.englishName)).toStrictEqual(['Zebra', 'Ärger', 'Apfel']);
  });
});
