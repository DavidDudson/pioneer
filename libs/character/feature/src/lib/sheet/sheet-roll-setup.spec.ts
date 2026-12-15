import { signal } from '@angular/core';
import { ActiveEffectSchema, EffectCommandField, EffectInstanceId } from '@pioneer/character/domain';
import type { PlayCommand } from '@pioneer/character/domain';
import type { FortunedRoll } from '@pioneer/rules/dice';
import { DiceExpressionText, DieFace, parseDiceExpression } from '@pioneer/rules/dice';
import { scriptedRandom } from '@pioneer/rules/dice/testing';
import { RollEffectStatusKind, RuleId } from '@pioneer/rules/engine';
import type { RollEffects, SubstituteRollLine } from '@pioneer/rules/engine';
import { RuleSlug, SubstitutedRoll, SubstituteEffect } from '@pioneer/rules/rule-elements';
import { ContentId } from '@pioneer/rules/sdk';
import { message } from '@pioneer/shared/kernel';
import type { MessageDescriptor } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { endSpentEffects, rollCheck } from './sheet-roll-setup';

const ASSURED = ContentId.parse('00000000-0000-4000-8000-0000000000a1');
const OTHER = ContentId.parse('00000000-0000-4000-8000-0000000000a2');
const FIRST = EffectInstanceId.parse('00000000-0000-4000-8000-000000000001');
const SECOND = EffectInstanceId.parse('00000000-0000-4000-8000-000000000002');
const KEPT = EffectInstanceId.parse('00000000-0000-4000-8000-000000000003');

const EFFECTS = [
  ActiveEffectSchema.parse({ id: FIRST, effect: ASSURED }),
  ActiveEffectSchema.parse({ id: KEPT, effect: OTHER }),
  ActiveEffectSchema.parse({ id: SECOND, effect: ASSURED }),
];

const LINE: SubstituteRollLine = {
  id: RuleId.parse(`${ASSURED}#0`),
  label: { entry: ASSURED },
  entry: ASSURED,
  endsAfterRoll: true,
  slug: RuleSlug.parse('assured'),
  value: SubstitutedRoll.parse(10),
  required: true,
  effectType: SubstituteEffect.Fortune,
  status: { kind: RollEffectStatusKind.Applied },
};

function effectsOf(...substitutions: ReadonlyArray<SubstituteRollLine>): RollEffects {
  return { rollTwice: [], degreeAdjustments: [], substitutions };
}

interface FakePlay {
  readonly sent: Array<PlayCommand>;
  readonly send: (command: PlayCommand) => Promise<void>;
}

/** A play store that records what it is sent, and fails the send at position `failAt`. */
function fakePlay(failAt?: number): FakePlay {
  const sent: Array<PlayCommand> = [];

  return {
    sent,
    send: async (command) => {
      sent.push(command);

      if (sent.length - 1 === failAt) {
        throw new Error('revision conflict');
      }
    },
  };
}

describe(endSpentEffects, () => {
  it('ends every instance of the entry behind the required substitution, one after another, and no other', async () => {
    const play = fakePlay();
    await endSpentEffects(play, { effects: EFFECTS, rollEffects: effectsOf(LINE) }, signal(undefined));

    expect(play.sent).toStrictEqual([
      { field: EffectCommandField.RemoveEffect, id: FIRST },
      { field: EffectCommandField.RemoveEffect, id: SECOND },
    ]);
  });

  it('sends nothing when the substitution is only offered', async () => {
    const play = fakePlay();
    await endSpentEffects(
      play,
      { effects: EFFECTS, rollEffects: effectsOf({ ...LINE, required: false }) },
      signal(undefined),
    );

    expect(play.sent).toStrictEqual([]);
  });

  it('sends nothing without effects or roll effects', async () => {
    const play = fakePlay();
    await endSpentEffects(play, { effects: undefined, rollEffects: effectsOf(LINE) }, signal(undefined));
    await endSpentEffects(play, { effects: EFFECTS, rollEffects: undefined }, signal(undefined));

    expect(play.sent).toStrictEqual([]);
  });

  it('puts a failed removal in the failure signal, stops there and does not reject', async () => {
    const play = fakePlay(0);
    const failure = signal<MessageDescriptor | undefined>(undefined);
    await endSpentEffects(play, { effects: EFFECTS, rollEffects: effectsOf(LINE) }, failure);

    expect(play.sent).toHaveLength(1);
    expect(failure()).toStrictEqual(message('character.sheet.saveFailed'));
  });
});

describe(rollCheck, () => {
  const expression = parseDiceExpression(DiceExpressionText.parse('1d20+5'));

  const rolled = (rollEffects: RollEffects | undefined): FortunedRoll => {
    if (!expression.ok) {
      throw new Error('expression');
    }

    return rollCheck(expression.expression, scriptedRandom([DieFace.parse(3)]), rollEffects);
  };

  it('counts the die as the required value', () => {
    expect(rolled(effectsOf(LINE)).total).toBe(15);
  });

  it('rolls plain when nothing is required', () => {
    expect(rolled(effectsOf({ ...LINE, required: false })).total).toBe(8);
    expect(rolled(undefined).total).toBe(8);
  });
});
