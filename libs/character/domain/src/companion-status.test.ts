import { describe, expect, test } from 'bun:test';

import { ConditionValue, ContentId, HitPoints } from '@pioneer/rules/sdk';
import { newId } from '@pioneer/shared/kernel';

import { CompanionId } from './companion';
import {
  applyCompanionCommand,
  canBecome,
  CompanionCommandField,
  CompanionProblem,
  companionProblem,
  CompanionStatus,
  companionStatus,
  FRESH_COMPANION,
  isCompanionUsable,
  isDown,
} from './companion-status';
import type { CompanionCommand, CompanionPlay, CompanionsPlay } from './companion-status';
import { ConditionCommandField, ConditionInstanceId, UNLIMITED } from './conditions';
import { applyPlayCommand, FRESH_PLAY, PlayCommandField } from './play-state';
import type { PlayLimits } from './play-state';

const pip = CompanionId.parse(newId());
const moth = CompanionId.parse(newId());

// SAFETY: a companion status edit reads no limit, so an empty one stands in.
const NO_LIMITS = {} as PlayLimits;

const all = Object.values(CompanionStatus);

const move = (companion: CompanionId, status: CompanionStatus): CompanionCommand => ({
  field: CompanionCommandField.SetCompanionStatus,
  companion,
  status,
});

describe('a companion with no entry', () => {
  test('is active and usable', () => {
    expect(companionStatus({}, pip)).toBe(CompanionStatus.Active);
    expect(isCompanionUsable({}, pip)).toBe(true);
  });
});

describe('the status transitions', () => {
  test.each([
    [CompanionStatus.Active, CompanionStatus.Absent],
    [CompanionStatus.Active, CompanionStatus.Absorbed],
    [CompanionStatus.Active, CompanionStatus.Dead],
    [CompanionStatus.Absent, CompanionStatus.Active],
    [CompanionStatus.Absent, CompanionStatus.Dead],
    [CompanionStatus.Absorbed, CompanionStatus.Active],
    [CompanionStatus.Absorbed, CompanionStatus.Dead],
    [CompanionStatus.Dead, CompanionStatus.Active],
  ])('%s to %s is allowed', (from, to) => {
    expect(canBecome(from, to)).toBe(true);
  });

  test.each([
    [CompanionStatus.Absent, CompanionStatus.Absorbed],
    [CompanionStatus.Absorbed, CompanionStatus.Absent],
    [CompanionStatus.Dead, CompanionStatus.Absent],
    [CompanionStatus.Dead, CompanionStatus.Absorbed],
  ])('%s to %s is refused', (from, to) => {
    expect(canBecome(from, to)).toBe(false);
  });

  test('staying where it is is always allowed', () => {
    for (const status of all) {
      expect(canBecome(status, status)).toBe(true);
    }
  });

  test('every status reaches every other, directly or through active', () => {
    for (const from of all) {
      for (const to of all) {
        const direct = canBecome(from, to);
        const viaActive = canBecome(from, CompanionStatus.Active) && canBecome(CompanionStatus.Active, to);
        expect(direct || viaActive).toBe(true);
      }
    }
  });

  test('only an active companion is usable', () => {
    for (const status of all) {
      const companions: CompanionsPlay = { [pip]: { ...FRESH_COMPANION, status } };
      expect(isCompanionUsable(companions, pip)).toBe(status === CompanionStatus.Active);
    }
  });
});

describe('refusing a status edit', () => {
  test('a companion the character does not own is unknown', () => {
    expect(companionProblem({}, move(moth, CompanionStatus.Dead), [pip])).toBe(CompanionProblem.Unknown);
  });

  test('a move the machine forbids is illegal', () => {
    const dead: CompanionsPlay = { [pip]: { ...FRESH_COMPANION, status: CompanionStatus.Dead } };

    expect(companionProblem(dead, move(pip, CompanionStatus.Absent), [pip])).toBe(CompanionProblem.Illegal);
  });

  test('an allowed move on a live companion is not refused', () => {
    expect(companionProblem({}, move(pip, CompanionStatus.Dead), [pip])).toBeUndefined();
  });
});

describe('applying a status edit to play state', () => {
  test('sets the status of that companion only', () => {
    const after = applyPlayCommand(FRESH_PLAY, move(pip, CompanionStatus.Dead), NO_LIMITS);

    expect(after.companions).toStrictEqual({ [pip]: { ...FRESH_COMPANION, status: CompanionStatus.Dead } });
    expect(companionStatus(after.companions, moth)).toBe(CompanionStatus.Active);
  });

  test('raising the dead sets it active again', () => {
    const dead = applyCompanionCommand({}, move(pip, CompanionStatus.Dead));
    const raised = applyCompanionCommand(dead, move(pip, CompanionStatus.Active));

    expect(companionStatus(raised, pip)).toBe(CompanionStatus.Active);
  });

  test('does not touch Hit Points or conditions', () => {
    const after = applyPlayCommand(FRESH_PLAY, move(pip, CompanionStatus.Absent), NO_LIMITS);

    expect(after.hp).toStrictEqual(FRESH_PLAY.hp);
    expect(after.conditions).toStrictEqual(FRESH_PLAY.conditions);
  });

  test('its field is a play command field', () => {
    expect(PlayCommandField.SetCompanionStatus).toBe(CompanionCommandField.SetCompanionStatus);
  });

  test('a play state with no companions reads as none', () => {
    expect(FRESH_PLAY.companions).toStrictEqual({});
  });
});

describe('a companion’s Hit Points, conditions and Command', () => {
  const frightened = {
    id: ConditionInstanceId.parse(newId()),
    condition: ContentId.parse('00000000-0000-4000-8000-0000000000f1'),
    value: ConditionValue.parse(1),
    duration: UNLIMITED,
  };

  test('damage and temporary Hit Points are the companion’s own, and the master’s are untouched', () => {
    const hurt = applyPlayCommand(
      FRESH_PLAY,
      { field: CompanionCommandField.SetCompanionDamage, companion: pip, damage: HitPoints.parse(7) },
      NO_LIMITS,
    );

    const warded = applyPlayCommand(
      hurt,
      { field: CompanionCommandField.SetCompanionTempHp, companion: pip, temp: HitPoints.parse(3) },
      NO_LIMITS,
    );

    expect(warded.companions[pip]).toMatchObject({ damage: 7, temp: 3 });
    expect(warded.hp).toStrictEqual(FRESH_PLAY.hp);
  });

  test('a condition applies to the companion and not to its master', () => {
    const afraid = applyPlayCommand(
      FRESH_PLAY,
      {
        field: CompanionCommandField.CompanionCondition,
        companion: pip,
        change: { field: ConditionCommandField.AddCondition, condition: frightened },
      },
      NO_LIMITS,
    );

    expect(afraid.companions[pip]?.conditions).toStrictEqual([frightened]);
    expect(afraid.conditions).toStrictEqual([]);
  });

  test('a condition is removed from the companion by its id', () => {
    const afraid = applyCompanionCommand(
      {},
      {
        field: CompanionCommandField.CompanionCondition,
        companion: pip,
        change: { field: ConditionCommandField.AddCondition, condition: frightened },
      },
    );

    const calm = applyCompanionCommand(afraid, {
      field: CompanionCommandField.CompanionCondition,
      companion: pip,
      change: { field: ConditionCommandField.RemoveCondition, id: frightened.id },
    });

    expect(calm[pip]?.conditions).toStrictEqual([]);
  });

  test('a Command is remembered until the turn ends', () => {
    const commanded = applyCompanionCommand(
      {},
      { field: CompanionCommandField.SetCompanionCommanded, companion: pip, commanded: true },
    );

    expect(commanded[pip]?.commanded).toBe(true);
  });

  test('any of these edits to a companion the character does not own is unknown', () => {
    const edit: CompanionCommand = {
      field: CompanionCommandField.SetCompanionDamage,
      companion: moth,
      damage: HitPoints.parse(1),
    };

    expect(companionProblem({}, edit, [pip])).toBe(CompanionProblem.Unknown);
  });
});

describe('a familiar at 0 Hit Points', () => {
  const MAX = HitPoints.parse(25);

  test('is down once its damage reaches its maximum, and not before', () => {
    expect(isDown(HitPoints.parse(24), MAX)).toBe(false);
    expect(isDown(HitPoints.parse(25), MAX)).toBe(true);
    expect(isDown(HitPoints.parse(40), MAX)).toBe(true);
  });

  test('dying ends its Command and keeps what it suffered', () => {
    const commanded = applyCompanionCommand(
      {},
      { field: CompanionCommandField.SetCompanionCommanded, companion: pip, commanded: true },
    );

    const dead = applyCompanionCommand(commanded, move(pip, CompanionStatus.Dead));

    expect(dead[pip]).toMatchObject({ status: CompanionStatus.Dead, commanded: false });
  });

  test('a dead familiar cannot be commanded', () => {
    const dead = applyCompanionCommand({}, move(pip, CompanionStatus.Dead));

    const order: CompanionCommand = {
      field: CompanionCommandField.SetCompanionCommanded,
      companion: pip,
      commanded: true,
    };

    expect(companionProblem(dead, order, [pip])).toBe(CompanionProblem.Inactive);
  });

  test('a replacement is unhurt and free of conditions', () => {
    const hurt = applyCompanionCommand(
      {},
      { field: CompanionCommandField.SetCompanionDamage, companion: pip, damage: MAX },
    );

    const dead = applyCompanionCommand(hurt, move(pip, CompanionStatus.Dead));
    const raised = applyCompanionCommand(dead, move(pip, CompanionStatus.Active));

    expect(raised[pip]).toStrictEqual(FRESH_COMPANION);
  });
});

describe('Support and Command', () => {
  const live = [pip];

  function problemOf(entry: Partial<CompanionPlay>, command: CompanionCommand): CompanionProblem | undefined {
    return companionProblem({ [pip]: { ...FRESH_COMPANION, ...entry } }, command, live);
  }

  const support: CompanionCommand = {
    field: CompanionCommandField.SetCompanionSupported,
    companion: pip,
    supported: true,
  };

  const command: CompanionCommand = {
    field: CompanionCommandField.SetCompanionCommanded,
    companion: pip,
    commanded: true,
  };

  test('a companion supports once it is with its master', () => {
    expect(problemOf({}, support)).toBeUndefined();
    expect(problemOf({ status: CompanionStatus.Absent }, support)).toBe(CompanionProblem.Inactive);
    expect(applyCompanionCommand({}, support)[pip]?.supported).toBe(true);
  });

  test('a commanded companion cannot support, and a supporting one cannot be commanded', () => {
    expect(problemOf({ commanded: true }, support)).toBe(CompanionProblem.Commanded);
    expect(problemOf({ supported: true }, command)).toBe(CompanionProblem.Supporting);
  });

  test('ending Support is always allowed, and death ends it', () => {
    const end: CompanionCommand = { ...support, supported: false };

    expect(problemOf({ supported: true, status: CompanionStatus.Absent }, end)).toBeUndefined();

    const died = applyCompanionCommand(
      { [pip]: { ...FRESH_COMPANION, supported: true } },
      { field: CompanionCommandField.SetCompanionStatus, companion: pip, status: CompanionStatus.Dead },
    );

    expect(died[pip]?.supported).toBe(false);
  });
});
