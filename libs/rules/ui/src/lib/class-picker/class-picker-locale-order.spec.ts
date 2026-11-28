import { TestBed } from '@angular/core/testing';
import { LocaleFormat } from '@pioneer/frontier';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { classRow } from '../testing/class-picker-fixtures';
import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import { shownClassRows } from './class-picker-table';

const reversed = (left: string, right: string): number => right.localeCompare(left, 'en');

describe('class picker ordering follows the active locale', () => {
  let format: LocaleFormat;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting()] });
    format = TestBed.inject(LocaleFormat);
  });

  it('orders class names by the locale format', () => {
    const rows = [classRow({ id: 'a', name: 'Alchemist' }), classRow({ id: 'b', name: 'Bard' })];
    const sort = { column: 'name', descending: false };

    expect(shownClassRows(rows, '', { sort, format }).map(({ id }) => id)).toStrictEqual(['a', 'b']);

    vi.spyOn(format, 'compareNames').mockImplementation(reversed);

    expect(shownClassRows(rows, '', { sort, format }).map(({ id }) => id)).toStrictEqual(['b', 'a']);
  });
});
