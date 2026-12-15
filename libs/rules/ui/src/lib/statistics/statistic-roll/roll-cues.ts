import { CueFill, CueTone } from '@pioneer/frontier';
import { LineStatusKind, RollEffectStatusKind } from '@pioneer/rules/engine';
import type { RollEffectStatus, StatisticValue } from '@pioneer/rules/engine';
import { RollKept } from '@pioneer/rules/rule-elements';

/** What a roll button shows beyond its modifier. */
export interface RollCues {
  /** Green for a net bonus from the applied lines, red for a net penalty. */
  readonly tone: CueTone;
  /** Fortune or misfortune that applies; both together cancel. */
  readonly fill: CueFill;
  /** An applied effect shifts the degree of success. */
  readonly marked: boolean;
  /** Something would change the roll in some situation: a conditional line or effect not yet in play. */
  readonly conditional: boolean;
}

function isConditional(status: RollEffectStatus): boolean {
  return status.kind === RollEffectStatusKind.Conditional;
}

function isApplied(status: RollEffectStatus): boolean {
  return status.kind === RollEffectStatusKind.Applied;
}

function toneOf(statistic: StatisticValue): CueTone {
  const net = statistic.lines
    .filter(({ status }) => status.kind === LineStatusKind.Applied)
    .reduce((sum, { value }) => sum + (value ?? 0), 0);

  if (net > 0) {
    return CueTone.Positive;
  }

  return net < 0 ? CueTone.Negative : CueTone.Neutral;
}

function fillOf(statistic: StatisticValue): CueFill {
  const applied = (statistic.rollEffects?.rollTwice ?? []).filter(({ status }) => isApplied(status));
  const fortune = applied.some(({ keep }) => keep === RollKept.Higher);
  const misfortune = applied.some(({ keep }) => keep === RollKept.Lower);

  if (fortune === misfortune) {
    return CueFill.None;
  }

  return fortune ? CueFill.Positive : CueFill.Negative;
}

/**
 * The cues of a check's roll button: text colour from the sign of what applies, the background from fortune or
 * misfortune, the border from a shifted degree of success, and whether to mark conditional lines with an asterisk. A
 * line another beats ("beaten by") would change nothing, so it is no reason for an asterisk.
 */
export function rollCues(statistic: StatisticValue): RollCues {
  const effects = statistic.rollEffects;

  return {
    tone: toneOf(statistic),
    fill: fillOf(statistic),
    marked: (effects?.degreeAdjustments ?? []).some(({ status }) => isApplied(status)),
    conditional:
      statistic.lines.some(
        ({ status }) => status.kind === LineStatusKind.Conditional && status.beatenBy === undefined,
      ) ||
      (effects?.rollTwice ?? []).some(({ status }) => isConditional(status)) ||
      (effects?.degreeAdjustments ?? []).some(({ status }) => isConditional(status)) ||
      (effects?.substitutions ?? []).some(({ status }) => isConditional(status)),
  };
}
