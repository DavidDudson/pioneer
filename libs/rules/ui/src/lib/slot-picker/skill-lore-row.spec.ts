import { LORE_NAME_MAX_LENGTH } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { skillRow } from '../testing/slot-picker-fixtures';
import { typedLoreRow } from './skill-lore-row';
import type { Say } from './skill-lore-row';

const say: Say = (key, params) => `${key}|${String(params?.['name'])}`;
const LISTED = [skillRow({ id: 'sailing-lore', name: 'Sailing Lore' }), skillRow({ id: 'arcana', name: 'Arcana' })];

interface Offered {
  readonly id: string;
  readonly label: string;
}

function offered(query: string): Offered | undefined {
  const row = typedLoreRow(query, LISTED, say);

  return row === undefined ? undefined : { id: row.id, label: row.name };
}

describe(typedLoreRow, () => {
  it.each([
    ['empty', ''],
    ['no letters or digits', '!!!'],
    ['a name a listed Lore already has', 'Sailing Lore'],
    ['a name that folds to a listed topic', 'Sailing!'],
    ['a name that folds to a listed topic without accents', 'Säiling'],
    ['a name over the length limit', 'a'.repeat(LORE_NAME_MAX_LENGTH + 1)],
  ])('offers nothing for %s', (_label, typed) => {
    expect(offered(typed)).toBeUndefined();
  });

  it('offers the typed name as a Lore', () => {
    expect(offered('Gardening')).toStrictEqual({ id: 'lore:Gardening', label: expect.stringContaining('|Gardening') });
  });

  it('keeps the Lore word out of the offered name but in the picked id', () => {
    expect(offered('Gardening Lore')).toStrictEqual({
      id: 'lore:Gardening Lore',
      label: expect.stringContaining('|Gardening'),
    });
    expect(offered('Gardening Lore')?.label.endsWith('|Gardening')).toBe(true);
  });

  it('offers a name at exactly the length limit', () => {
    expect(offered('a'.repeat(LORE_NAME_MAX_LENGTH))?.id).toBe(`lore:${'a'.repeat(LORE_NAME_MAX_LENGTH)}`);
  });
});
