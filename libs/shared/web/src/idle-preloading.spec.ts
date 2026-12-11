import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import type { Observable } from 'rxjs';
import { describe, expect, it } from 'vitest';

import { IdlePreloading, PREFETCH_WHEN_IDLE } from './idle-preloading';
import { IDLE_SCHEDULER } from './idle-scheduler';

interface Setup {
  readonly strategy: IdlePreloading;
  readonly runIdle: () => void;
}

function setup(): Setup {
  const tasks: Array<() => void> = [];
  TestBed.configureTestingModule({
    providers: [
      {
        provide: IDLE_SCHEDULER,
        useValue: (task: () => void): void => {
          tasks.push(task);
        },
      },
    ],
  });

  return {
    strategy: TestBed.inject(IdlePreloading),
    runIdle: () => {
      for (const task of tasks.splice(0)) {
        task();
      }
    },
  };
}

interface CountingLoad {
  readonly load: () => Observable<string>;
  readonly loads: () => number;
}

function countingLoad(): CountingLoad {
  let loads = 0;

  return {
    load: () => {
      loads += 1;

      return of('loaded');
    },
    loads: () => loads,
  };
}

describe(IdlePreloading, () => {
  it('loads a marked route only once the browser is idle', () => {
    const { strategy, runIdle } = setup();
    const { load, loads } = countingLoad();
    const emitted: Array<unknown> = [];

    strategy.preload({ path: 'next', data: PREFETCH_WHEN_IDLE }, load).subscribe((value) => {
      emitted.push(value);
    });
    expect(loads()).toBe(0);

    runIdle();
    expect(emitted).toStrictEqual(['loaded']);
  });

  it('never preloads an unmarked route', () => {
    const { strategy, runIdle } = setup();
    const { load, loads } = countingLoad();

    strategy.preload({ path: 'rare' }, load).subscribe();
    runIdle();
    expect(loads()).toBe(0);
  });
});
