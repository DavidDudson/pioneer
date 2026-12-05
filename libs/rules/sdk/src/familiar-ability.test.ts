import { describe, expect, test } from 'bun:test';

import { ActionData } from './action';
import { EntrySlug } from './content-id';
import { familiarAbilityOf, FamiliarAbilityType } from './familiar-ability';

describe('familiarAbilityOf', () => {
  test.each(['action:familiar-focus', 'action:spell-battery', 'action:lifelink'])('%s is a master ability', (slug) => {
    expect(familiarAbilityOf(EntrySlug.parse(slug))).toEqual({ type: FamiliarAbilityType.Master });
  });

  test.each(['action:tough', 'action:speech', 'action:not-listed'])('%s is a familiar ability', (slug) => {
    expect(familiarAbilityOf(EntrySlug.parse(slug))).toEqual({ type: FamiliarAbilityType.Familiar });
  });
});

describe('ActionData.familiarAbility', () => {
  test('is optional and takes a type', () => {
    expect(ActionData.safeParse({}).success).toBe(true);
    expect(ActionData.safeParse({ familiarAbility: { type: 'master' } }).success).toBe(true);
  });

  test('refuses an unknown type or extra fields', () => {
    expect(ActionData.safeParse({ familiarAbility: { type: 'pet' } }).success).toBe(false);
    expect(ActionData.safeParse({ familiarAbility: { type: 'master', extra: 1 } }).success).toBe(false);
  });
});
