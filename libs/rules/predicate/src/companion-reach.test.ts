import { describe, expect, test } from 'bun:test';

import {
  COMPANION_MOUNTED,
  COMPANION_REACH,
  CompanionTier,
  companionTierRollOption,
  Predicate,
  RollOption,
} from '@pioneer/rules/sdk';
import type { JsonValue } from '@pioneer/rules/sdk';
import { CORE_NAMESPACES } from '@pioneer/rules/sdk/testing';

import { evaluatePredicate } from './evaluate';
import { PredicateFacts } from './facts';
import { Truth } from './truth';

function verdict(predicate: JsonValue, ...options: ReadonlyArray<RollOption>): Truth {
  return evaluatePredicate(Predicate.parse(predicate), new PredicateFacts(options, CORE_NAMESPACES));
}

describe('the roll options of a companion', () => {
  test('are named as the rules read them', () => {
    expect(companionTierRollOption(CompanionTier.Nimble)).toBe(RollOption.parse('self:companion:tier:nimble'));
    expect(COMPANION_REACH).toBe(RollOption.parse('target:within-companion-reach'));
  });

  test('a target in reach is unknown on the sheet and holds once the roll says so', () => {
    const predicate = [COMPANION_REACH];

    expect(verdict(predicate)).toBe(Truth.Unknown);
    expect(verdict(predicate, COMPANION_REACH)).toBe(Truth.True);
  });

  test('a tier is known: held holds, not held does not', () => {
    const predicate = [companionTierRollOption(CompanionTier.Savage)];

    expect(verdict(predicate)).toBe(Truth.False);
    expect(verdict(predicate, companionTierRollOption(CompanionTier.Savage))).toBe(Truth.True);
  });

  test('mounted and in reach together are unknown until both are chosen', () => {
    const predicate = [COMPANION_REACH, COMPANION_MOUNTED];

    expect(verdict(predicate, COMPANION_REACH)).toBe(Truth.Unknown);
    expect(verdict(predicate, COMPANION_REACH, COMPANION_MOUNTED)).toBe(Truth.True);
  });
});
