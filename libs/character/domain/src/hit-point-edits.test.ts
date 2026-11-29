import { describe, expect, test } from 'bun:test';

import { HitPoints } from '@pioneer/rules/sdk';

import { afterHitPointLoss } from './hit-point-edits';
import { FRESH_PLAY } from './play-state';

const hp = (value: number): HitPoints => HitPoints.parse(value);
const MAX = hp(30);
const NOTHING = { lost: hp(0), unrecoverable: hp(0) };

const hurt = (damage: number, temp = 0): typeof FRESH_PLAY => ({
  ...FRESH_PLAY,
  hp: { damage: hp(damage), temp: hp(temp) },
});

describe('afterHitPointLoss', () => {
  test('a new loss is damage that leaves temporary Hit Points and the death track alone', () => {
    const lost = { lost: hp(8), unrecoverable: hp(0) };

    const after = afterHitPointLoss(hurt(3, 5), { before: NOTHING, after: lost }, MAX);

    expect(after.hp).toEqual({ damage: hp(11), temp: hp(5) });
    expect(after.dying).toBe(FRESH_PLAY.dying);
  });

  test('a loss already counted is not taken twice, and one that ended gives nothing back', () => {
    const lost = { lost: hp(8), unrecoverable: hp(0) };

    expect(afterHitPointLoss(hurt(8), { before: lost, after: lost }, MAX).hp.damage).toBe(hp(8));
    expect(afterHitPointLoss(hurt(8), { before: lost, after: NOTHING }, MAX).hp.damage).toBe(hp(8));
  });

  test('damage is kept at what is not recoverable, and the loss stays within the maximum', () => {
    const stuck = { lost: hp(6), unrecoverable: hp(6) };

    expect(afterHitPointLoss(hurt(0), { before: stuck, after: stuck }, MAX).hp.damage).toBe(hp(6));
    expect(
      afterHitPointLoss(hurt(28), { before: NOTHING, after: { lost: hp(9), unrecoverable: hp(0) } }, MAX).hp.damage,
    ).toBe(MAX);
  });
});
