import { describe, expect, test } from 'bun:test';

import { renameStatusRoles } from './codemod-status-roles.ts';

describe('renameStatusRoles', () => {
  test('renames emphasis and on-emphasis colour utilities', () => {
    expect(renameStatusRoles('border-accent-emphasis bg-accent-emphasis text-accent-on-emphasis')).toBe(
      'border-accent-solid bg-accent-solid text-accent-on-solid',
    );
  });

  test('keeps motion tokens and other text', () => {
    const text = 'duration-emphasis ease-emphasis marks: emphasis';

    expect(renameStatusRoles(text)).toBe(text);
  });
});
