import { CompanionStatus, TurnPhase } from '@pioneer/character/domain';

/** What decides whether a master can Command a companion now. */
export interface CommandState {
  /** The content holds the Command an Animal action. */
  readonly hasAction: boolean;
  /** The phase of the master's turn; undefined when no turn is running. */
  readonly phase: TurnPhase | undefined;
  readonly status: CompanionStatus;
  /** It was commanded this turn already. */
  readonly commanded: boolean;
  /** A change is on its way. */
  readonly busy: boolean;
}

/**
 * Command an Animal gives a companion 2 actions on its master's turn. It is spent during the turn, on a companion that
 * is with its master and not yet commanded; a dead or absent one cannot be commanded (animal-companions.md).
 */
export function canCommand({ hasAction, phase, status, commanded, busy }: CommandState): boolean {
  return hasAction && phase === TurnPhase.Turn && status === CompanionStatus.Active && !commanded && !busy;
}
