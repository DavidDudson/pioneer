import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { RollLogLauncher } from './roll-log-launcher';

describe(RollLogLauncher, () => {
  it('has nothing to open until a log registers, and opens it once one does', () => {
    const launcher = TestBed.inject(RollLogLauncher);
    const open = vi.fn<() => void>();
    expect(launcher.available()).toBe(false);
    launcher.open();
    expect(open).not.toHaveBeenCalled();
    launcher.register(open);
    expect(launcher.available()).toBe(true);
    launcher.open();
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('forgets a log when it unregisters, but not one that replaced it', () => {
    const launcher = TestBed.inject(RollLogLauncher);
    const stale = launcher.register(vi.fn<() => void>());
    const unregister = launcher.register(vi.fn<() => void>());
    stale();
    expect(launcher.available()).toBe(true);
    unregister();
    expect(launcher.available()).toBe(false);
  });
});
