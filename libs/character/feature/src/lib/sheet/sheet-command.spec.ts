import { CompanionStatus, TurnPhase } from '@pioneer/character/domain';
import { describe, expect, it } from 'vitest';

import { canSpendOnCompanion } from './sheet-command';
import type { CompanionActionState } from './sheet-command';

const READY: CompanionActionState = {
  hasAction: true,
  phase: TurnPhase.Turn,
  status: CompanionStatus.Active,
  commanded: false,
  supporting: false,
  busy: false,
};

describe(canSpendOnCompanion, () => {
  it('allows an action on an active companion during its master’s turn', () => {
    expect(canSpendOnCompanion(READY)).toBe(true);
  });

  it('refuses it when no turn is running', () => {
    expect(canSpendOnCompanion({ ...READY, phase: undefined })).toBe(false);
  });

  it('refuses it outside the master’s own turn phase', () => {
    expect(canSpendOnCompanion({ ...READY, phase: TurnPhase.OffTurn })).toBe(false);
  });

  it('refuses it for a dead companion', () => {
    expect(canSpendOnCompanion({ ...READY, status: CompanionStatus.Dead })).toBe(false);
  });

  it('refuses it for one that is away', () => {
    expect(canSpendOnCompanion({ ...READY, status: CompanionStatus.Absent })).toBe(false);
  });

  it('refuses it for a companion that was commanded this turn', () => {
    expect(canSpendOnCompanion({ ...READY, commanded: true })).toBe(false);
  });

  it('refuses it for a companion that is supporting', () => {
    expect(canSpendOnCompanion({ ...READY, supporting: true })).toBe(false);
  });

  it('refuses it while the content lacks the action', () => {
    expect(canSpendOnCompanion({ ...READY, hasAction: false })).toBe(false);
  });

  it('refuses it while a change is on its way', () => {
    expect(canSpendOnCompanion({ ...READY, busy: true })).toBe(false);
  });
});
