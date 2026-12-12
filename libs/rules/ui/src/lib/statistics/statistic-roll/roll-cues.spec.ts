import { CueFill, CueTone } from '@pioneer/frontier';
import { RollEffectStatusKind } from '@pioneer/rules/engine';
import type {
  BreakdownLine,
  DegreeAdjustmentLine,
  RollEffects,
  RollEffectStatus,
  RollTwiceLine,
  StatisticValue,
} from '@pioneer/rules/engine';
import { RollKept } from '@pioneer/rules/rule-elements';
import { DegreeChange, ModifierType, Predicate } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import {
  IN_DARKNESS,
  line,
  ruleId,
  statistic,
  STEADY_GRIP,
  SURE_FOOTING,
  term,
} from '../../testing/breakdown-fixtures';
import { rollCues } from './roll-cues';

const APPLIED: RollEffectStatus = { kind: RollEffectStatusKind.Applied };

const CONDITIONAL: RollEffectStatus = {
  kind: RollEffectStatusKind.Conditional,
  when: Predicate.parse({ nodes: ['lighting:darkness'], roots: [0] }),
  summary: undefined,
};

function rollTwice(keep: RollKept, status: RollEffectStatus = APPLIED): RollTwiceLine {
  return {
    id: ruleId(STEADY_GRIP, 1),
    label: { entry: STEADY_GRIP },
    entry: STEADY_GRIP,
    endsAfterRoll: false,
    keep,
    status,
  };
}

function degree(status: RollEffectStatus = APPLIED): DegreeAdjustmentLine {
  return {
    id: ruleId(SURE_FOOTING, 1),
    label: { entry: SURE_FOOTING },
    entry: SURE_FOOTING,
    endsAfterRoll: false,
    adjustment: { success: DegreeChange.OneDegreeBetter },
    status,
  };
}

function check(lines: ReadonlyArray<BreakdownLine> = [], rollEffects?: Partial<RollEffects>): StatisticValue {
  const base = statistic('skill:acrobatics', { base: [term('5', 5)], lines });

  return rollEffects === undefined
    ? base
    : { ...base, rollEffects: { rollTwice: [], degreeAdjustments: [], substitutions: [], ...rollEffects } };
}

const BONUS = line(STEADY_GRIP, { type: ModifierType.Status, value: 2 });
const PENALTY = line(SURE_FOOTING, { type: ModifierType.Circumstance, value: -2 });

describe(rollCues, () => {
  it('is neutral when nothing applies or is conditional', () => {
    expect(rollCues(check())).toStrictEqual({
      tone: CueTone.Neutral,
      fill: CueFill.None,
      marked: false,
      conditional: false,
    });
  });

  it('is green for a net bonus from the applied lines', () => {
    const cues = rollCues(check([BONUS]));

    expect(cues.tone).toBe(CueTone.Positive);
  });

  it('is red for a net penalty from the applied lines', () => {
    const cues = rollCues(check([PENALTY]));

    expect(cues.tone).toBe(CueTone.Negative);
  });

  it('is neutral when a bonus and a penalty cancel', () => {
    const cues = rollCues(check([BONUS, PENALTY]));

    expect(cues.tone).toBe(CueTone.Neutral);
  });

  it('ignores a conditional line for its colour but marks it with an asterisk', () => {
    const conditional = line(STEADY_GRIP, { type: ModifierType.Status, value: 2, status: IN_DARKNESS });
    const cues = rollCues(check([conditional]));

    expect(cues).toMatchObject({ tone: CueTone.Neutral, conditional: true });
  });

  it('marks a conditional fortune or degree adjustment with an asterisk without applying it', () => {
    const fortune = rollCues(check([], { rollTwice: [rollTwice(RollKept.Higher, CONDITIONAL)] }));
    const shift = rollCues(check([], { degreeAdjustments: [degree(CONDITIONAL)] }));

    expect(fortune).toMatchObject({ fill: CueFill.None, conditional: true });
    expect(shift).toMatchObject({ marked: false, conditional: true });
  });

  it('shows fortune for an applied keep-higher and misfortune for an applied keep-lower', () => {
    const fortune = rollCues(check([], { rollTwice: [rollTwice(RollKept.Higher)] }));
    const misfortune = rollCues(check([], { rollTwice: [rollTwice(RollKept.Lower)] }));

    expect(fortune.fill).toBe(CueFill.Positive);
    expect(misfortune.fill).toBe(CueFill.Negative);
  });

  it('shows neither when fortune and misfortune both apply, as they cancel', () => {
    const both = [rollTwice(RollKept.Higher), rollTwice(RollKept.Lower)];
    const cues = rollCues(check([], { rollTwice: both }));

    expect(cues.fill).toBe(CueFill.None);
  });

  it('shows a shifted degree for an applied adjustment', () => {
    const cues = rollCues(check([], { degreeAdjustments: [degree()] }));

    expect(cues.marked).toBe(true);
  });
});
