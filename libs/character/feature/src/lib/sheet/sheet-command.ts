import { CompanionStatus, TurnPhase } from '@pioneer/character/domain';

/** What decides whether a master can spend an action on a companion now, to Command it or to use Support. */
export interface CompanionActionState {
  /** The content holds the action. */
  readonly hasAction: boolean;
  /** The phase of the master's turn; undefined when no turn is running. */
  readonly phase: TurnPhase | undefined;
  readonly status: CompanionStatus;
  /** It was commanded this turn already: a commanded companion has used its actions and cannot Support. */
  readonly commanded: boolean;
  /** It is supporting: until its master's next turn it takes only basic move actions, so it cannot be commanded or Support again. */
  readonly supporting: boolean;
  /** A change is on its way. */
  readonly busy: boolean;
}

/**
 * Command an Animal gives a companion 2 actions, and Support asks for one, both on its master's turn. Either is spent
 * on a companion that is with its master and not yet commanded or supporting; a dead or absent one cannot be (animal-companions.md).
 */
export function canSpendOnCompanion({
  hasAction,
  phase,
  status,
  commanded,
  supporting,
  busy,
}: CompanionActionState): boolean {
  return (
    hasAction && phase === TurnPhase.Turn && status === CompanionStatus.Active && !commanded && !supporting && !busy
  );
}
