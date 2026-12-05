import { CompanionStatus, TurnPhase } from '@pioneer/character/domain';
import { describe, expect, it } from 'vitest';

import { canCommand, canSupport } from './sheet-command';
import type { CommandState, SupportState } from './sheet-command';

const READY: CommandState = {
  hasAction: true,
  phase: TurnPhase.Turn,
  status: CompanionStatus.Active,
  commanded: false,
  busy: false,
};

describe(canCommand, () => {
  it('allows Command on an active companion during its master’s turn', () => {
    expect(canCommand(READY)).toBe(true);
  });

  it('refuses it when no turn is running', () => {
    expect(canCommand({ ...READY, phase: undefined })).toBe(false);
  });

  it('refuses it for a dead companion', () => {
    expect(canCommand({ ...READY, status: CompanionStatus.Dead })).toBe(false);
  });

  it('refuses it for one that is away', () => {
    expect(canCommand({ ...READY, status: CompanionStatus.Absent })).toBe(false);
  });

  it('refuses it twice in a turn', () => {
    expect(canCommand({ ...READY, commanded: true })).toBe(false);
  });

  it('refuses it while the content lacks the action', () => {
    expect(canCommand({ ...READY, hasAction: false })).toBe(false);
  });
});

const SUPPORT_READY: SupportState = { ...READY };

describe(canSupport, () => {
  it('allows Support from an active companion during its master’s turn', () => {
    expect(canSupport(SUPPORT_READY)).toBe(true);
  });

  it('refuses it from a companion that was commanded this turn', () => {
    expect(canSupport({ ...SUPPORT_READY, commanded: true })).toBe(false);
  });

  it('refuses it from a dead companion', () => {
    expect(canSupport({ ...SUPPORT_READY, status: CompanionStatus.Dead })).toBe(false);
  });

  it('refuses it while the content lacks the action', () => {
    expect(canSupport({ ...SUPPORT_READY, hasAction: false })).toBe(false);
  });
});
