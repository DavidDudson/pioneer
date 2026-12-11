import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RollLogLauncher } from './roll-log-launcher';

/** A log that counts how often it was opened. */
class RecordingLog {
  public opened = 0;

  public readonly open = (): void => {
    this.opened += 1;
  };
}

describe(RollLogLauncher, () => {
  it('has nothing to open until a log registers, and opens it once one does', () => {
    const launcher = TestBed.inject(RollLogLauncher);
    const log = new RecordingLog();
    expect(launcher.available()).toBe(false);
    launcher.open();
    expect(log.opened).toBe(0);
    launcher.register(log.open);
    expect(launcher.available()).toBe(true);
    launcher.open();
    expect(log.opened).toBe(1);
  });

  it('forgets a log when it unregisters, but not one that replaced it', () => {
    const launcher = TestBed.inject(RollLogLauncher);
    const stale = launcher.register(new RecordingLog().open);
    const unregister = launcher.register(new RecordingLog().open);
    stale();
    expect(launcher.available()).toBe(true);
    unregister();
    expect(launcher.available()).toBe(false);
  });
});
