import { describe, expect, test } from 'bun:test';

import { classTokenProblem } from './class-tokens.ts';
import { renameStatusRoles } from './codemod-status-roles.ts';

describe('renameStatusRoles', () => {
  test('renames emphasis and on-emphasis colour utilities', () => {
    expect(renameStatusRoles('border-accent-emphasis bg-accent-emphasis text-accent-on-emphasis')).toBe(
      'border-accent-solid bg-accent-solid text-accent-on-solid',
    );
  });

  test.each(['accent', 'danger', 'success', 'warning', 'info'])('renames every utility of the %s role', (role) => {
    const before = `bg-${role}-emphasis text-${role}-on-emphasis border-x-${role}-emphasis`;
    const after = renameStatusRoles(before);

    expect(after).toBe(`bg-${role}-solid text-${role}-on-solid border-x-${role}-solid`);
    expect(classTokenProblem(after, false)).toBeUndefined();
  });

  test('keeps motion tokens and other text', () => {
    const text = 'duration-emphasis ease-emphasis marks: emphasis';

    expect(renameStatusRoles(text)).toBe(text);
  });
});
