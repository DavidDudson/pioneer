import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { LocaleFormat } from '@pioneer/frontier';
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

describe.each(TAGS)('shownLocales under %s', (tag) => {
  it('orders the English names the way the locale collates them', () => {
    const rows = localeRows(
      (locale) => `English name of ${locale}`,
      () => 1,
    );

    const shown = shownLocales(rows, {
      query: '',
      sort: { column: 'englishName', descending: false },
      format: formatIn(tag),
    });

    const collator = new Intl.Collator(tag, { sensitivity: 'base' });

    expect(shown.map((row) => row.englishName)).toStrictEqual(
      rows.map((row) => row.englishName).toSorted((left, right) => collator.compare(left, right)),
    );
  });
});
