import { CompanionStatus, TurnPhase } from '@pioneer/character/domain';
import { describe, expect, it } from 'vitest';

import { canCommand } from './sheet-command';
import type { CommandState } from './sheet-command';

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
