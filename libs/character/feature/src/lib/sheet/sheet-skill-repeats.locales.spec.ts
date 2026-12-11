import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { LocaleFormat } from '@pioneer/frontier';
import type { MessageParams } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { markTrainedAgain, trainedAgainNote } from './sheet-skill-repeats';

/** Tags with no catalog, so only the `Intl` list format is under test. */
const TAGS = ['de', 'ar', 'ja'] as const;
const SKILLS = ['Arcana', 'Crafting', 'Religion'] as const;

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

const translate = (_key: string, params: MessageParams): string => String(params['skills']);

describe.each(TAGS)('trainedAgainNote under %s', (tag) => {
  it('joins the skills the way the locale lists them', () => {
    const listed = new Intl.ListFormat(tag, { type: 'conjunction', style: 'long' }).format(SKILLS);

    const note = trainedAgainNote(SKILLS, translate, formatIn(tag));

    expect(note).toBe(listed);
  });

  it('words a picker option the same way, so the pickers list under the locale', () => {
    const options = [{ value: 'wizard', label: 'Wizard' }];

    const [marked] = markTrainedAgain(() => new Map([['wizard', SKILLS]]), options, {
      translate,
      format: formatIn(tag),
    });

    expect(marked?.description).toBe(new Intl.ListFormat(tag, { type: 'conjunction', style: 'long' }).format(SKILLS));
  });
});
