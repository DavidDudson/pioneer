import { TestBed } from '@angular/core/testing';
import { LocaleFormat } from '@pioneer/frontier';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import { languageRow } from '../testing/slot-picker-fixtures';
import { SlotPickerColumn } from './slot-picker-row';
import { shownLanguageRows } from './slot-picker-table';

const reversed = (left: string, right: string): number => right.localeCompare(left, 'en');

describe('slot picker ordering follows the active locale', () => {
  let format: LocaleFormat;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting()] });
    format = TestBed.inject(LocaleFormat);
  });

  it('orders languages by script with the locale format', () => {
    const rows = [
      languageRow({ id: 'a', name: 'Aklo', script: 'Aklo' }),
      languageRow({ id: 'b', name: 'Common', script: 'Common' }),
    ];

    const sort = { column: SlotPickerColumn.Script, descending: false };

    expect(shownLanguageRows(rows, '', { sort, format }).map(({ id }) => id)).toStrictEqual(['a', 'b']);

    vi.spyOn(format, 'compare').mockImplementation(reversed);

    expect(shownLanguageRows(rows, '', { sort, format }).map(({ id }) => id)).toStrictEqual(['b', 'a']);
  });
});
