import { BulkCount } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { BulkDraft, bulkOfDraft, draftOfBulk } from './custom-item-bulk';

describe('custom item Bulk draft', () => {
  it('reads light, none and whole numbers', () => {
    expect(bulkOfDraft('L')).toBe('light');
    expect(bulkOfDraft(' l ')).toBe('light');
    expect(bulkOfDraft('0')).toBe('negligible');
    expect(bulkOfDraft('-')).toBe('negligible');
    expect(bulkOfDraft('3')).toBe(3);
  });

  it('reads the largest whole number', () => {
    expect(bulkOfDraft('9999')).toBe(9999);
  });

  it('rejects anything else', () => {
    for (const bad of ['', 'x', '1.5', '-2', '01', 'LL', '10000']) {
      expect(BulkDraft.safeParse(bad).success).toBe(false);
    }
  });

  it('writes a Bulk back as it is typed', () => {
    expect(draftOfBulk(undefined)).toBe('0');
    expect(draftOfBulk('negligible')).toBe('0');
    expect(draftOfBulk('light')).toBe('L');
    expect(draftOfBulk(BulkCount.parse(2))).toBe('2');
  });
});
