import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { KeyPropertyRune } from '@pioneer/campaign/domain';
import { LocaleFormat } from '@pioneer/frontier';
import { describe, expect, it } from 'vitest';

import { runeLines } from '../home/campaign-key-item-row/campaign-key-item-row.component';

/** Tags with no catalog, so only the `Intl` list format is under test. */
const TAGS = ['de', 'ar', 'ja'] as const;
const NAMES = ['Flaming', 'Frost', 'Ghost touch'] as const;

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

describe.each(TAGS)('runeLines under %s', (tag) => {
  it('lists the property runes the way the locale lists them', () => {
    const property = NAMES.map((name, index) =>
      KeyPropertyRune.parse({ rune: `3c4d5e6f-7081-4b92-a3c4-d5e6f70819${String(index).padStart(2, '0')}`, name }),
    );

    const [line] = runeLines({ property }, formatIn(tag));

    expect(line?.params?.['names']).toBe(
      new Intl.ListFormat(tag, { type: 'conjunction', style: 'long' }).format(NAMES),
    );
  });
});
