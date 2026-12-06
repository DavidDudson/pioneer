import type { VitalsInPlay } from '@pioneer/rules/engine';
import { HitPoints } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { grantedLines } from './granted-vitals';

const vitals = (unrecoverable: number): VitalsInPlay => ({
  recovery: [],
  lostHitPoints: { lost: HitPoints.parse(8), unrecoverable: HitPoints.parse(unrecoverable), origins: [] },
});

describe('the lines of what rules give', () => {
  it('shows the Hit Points healing cannot restore', () => {
    expect(grantedLines(vitals(6))).toStrictEqual([
      { key: 'character.sheet.hp.unrecoverable', amount: 6, stoppedBy: [] },
    ]);
  });

  it('shows nothing when every lost Hit Point can be healed', () => {
    expect(grantedLines(vitals(0))).toStrictEqual([]);
  });
});
