import { ApplicationRef, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { notifyManager, provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { injectScopedQuery } from './scoped-query';
import type { ScopedQuery } from './scoped-query';

const MISSING = 'No record selected';

/** A record source that keeps the ids it was asked to read, and can hold the next read open. */
class FakeRecords {
  public readonly reads: Array<string> = [];
  private held: Promise<string> | undefined;

  public holdNext(answer: Promise<string>): void {
    this.held = answer;
  }

  public fetch = async (recordId: string): Promise<string> => {
    this.reads.push(recordId);
    const { held } = this;
    this.held = undefined;

    return held ?? `data of ${recordId}`;
  };
}

interface Setup {
  readonly id: WritableSignal<string | undefined>;
  readonly allowed: WritableSignal<boolean>;
  readonly records: FakeRecords;
  readonly scoped: ScopedQuery<string, string>;
}

function setup(): Setup {
  const id = signal<string | undefined>(undefined);
  const allowed = signal(true);
  const records = new FakeRecords();
  TestBed.configureTestingModule({ providers: [provideTanStackQuery(new QueryClient())] });

  const scoped = TestBed.runInInjectionContext(() =>
    injectScopedQuery<string, string>({
      id,
      key: (recordId) => ['records', recordId],
      fetch: records.fetch,
      missingMessage: MISSING,
      enabled: () => allowed(),
    }),
  );

  return { id, allowed, records, scoped };
}

async function settle(): Promise<void> {
  // The microtask scheduler in `beforeEach` has already delivered TanStack's notifications by now.
  await Promise.resolve();
  TestBed.tick();
  await TestBed.inject(ApplicationRef).whenStable();
  TestBed.tick();
}

/** A scoped query whose key narrows the record by a filter, and whose reads wait until the spec lets them end. */
interface Narrowed {
  readonly id: WritableSignal<string | undefined>;
  readonly filter: WritableSignal<string>;
  readonly scoped: ScopedQuery<string, string>;
  /** Lets the `index`th read end, once it has begun. */
  readonly finish: (index: number) => Promise<void>;
}

function narrowed(): Narrowed {
  const id = signal<string | undefined>('a');
  const filter = signal('all');
  const reads: Array<PromiseWithResolvers<undefined>> = [];
  TestBed.configureTestingModule({ providers: [provideTanStackQuery(new QueryClient())] });

  const scoped = TestBed.runInInjectionContext(() =>
    injectScopedQuery<string, string>({
      id,
      key: (recordId) => ['records', recordId, filter()],
      narrows: (recordId) => ['records', recordId],
      fetch: async (recordId) => {
        const answer = `${recordId} by ${filter()}`;
        const read = Promise.withResolvers<undefined>();
        reads.push(read);
        await read.promise;

        return answer;
      },
      missingMessage: MISSING,
    }),
  );

  return {
    id,
    filter,
    scoped,
    finish: async (index) => {
      await vi.waitFor(() => {
        expect(reads[index]).toBeDefined();
      });
      reads[index]?.resolve(undefined);
    },
  };
}

describe(injectScopedQuery, () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
    // TanStack batches its notifications on a timer by default; a microtask lets a spec wait on state, not on time.
    notifyManager.setScheduler((notify) => {
      queueMicrotask(notify);
    });
  });

  afterEach(() => {
    notifyManager.setScheduler((notify) => {
      setTimeout(notify, 0);
    });
  });

  it('reads nothing while no record is open', async () => {
    const { records, scoped } = setup();
    await settle();

    expect(records.reads).toStrictEqual([]);
    expect(scoped.query.data()).toBeUndefined();
  });

  it('reads the open record', async () => {
    const { id, records, scoped } = setup();
    id.set('a');
    await settle();

    expect(records.reads).toStrictEqual(['a']);
    expect(scoped.query.data()).toBe('data of a');
  });

  it('waits for the extra gate', async () => {
    const { id, allowed, records, scoped } = setup();
    allowed.set(false);
    id.set('a');
    await settle();

    expect(records.reads).toStrictEqual([]);

    allowed.set(true);
    await settle();

    expect(scoped.query.data()).toBe('data of a');
  });

  it('gives the open id, and throws when none is open', () => {
    const { id, scoped } = setup();

    expect(() => scoped.openId()).toThrow(MISSING);

    id.set('a');

    expect(scoped.openId()).toBe('a');
  });

  it('replaces the cached data with a value or an updater', async () => {
    const { id, scoped } = setup();
    id.set('a');
    await settle();

    await scoped.replace('a', 'new');
    await settle();

    expect(scoped.query.data()).toBe('new');

    await scoped.replace('a', (shown) => `${String(shown)}!`);
    await settle();

    expect(scoped.query.data()).toBe('new!');
  });

  it('refetches after an invalidation, unless told not to', async () => {
    const { id, records, scoped } = setup();
    id.set('a');
    await settle();
    await scoped.invalidate('a', { refetch: false });
    await settle();

    expect(records.reads).toStrictEqual(['a']);

    await scoped.invalidate('a');
    await settle();

    expect(records.reads).toStrictEqual(['a', 'a']);
  });

  it('keeps a read that was in flight from overwriting a mutation answer', async () => {
    const { id, records, scoped } = setup();
    const staleRead = Promise.withResolvers<string>();
    records.holdNext(staleRead.promise);
    id.set('a');
    await settle();

    await scoped.replace('a', 'new');
    staleRead.resolve('stale');
    await settle();

    expect(scoped.query.data()).toBe('new');
  });

  it('reads another record when the open one changes, and leaves the first alone', async () => {
    const { id, records, scoped } = setup();
    id.set('a');
    await settle();
    id.set('b');
    await vi.waitFor(() => {
      // The query reads the new id on a change-detection tick, which nothing else runs while this waits.
      TestBed.tick();
      expect(scoped.query.data()).toBe('data of b');
    });

    expect(records.reads).toStrictEqual(['a', 'b']);

    await scoped.replace('a', 'new');
    await settle();

    expect(scoped.query.data()).toBe('data of b');
  });

  describe('a key that narrows the record', () => {
    it('keeps what is shown while the same record is read under another narrowing', async () => {
      const { filter, scoped, finish } = narrowed();
      await finish(0);
      await vi.waitFor(() => {
        expect(scoped.query.data()).toBe('a by all');
      });

      filter.set('some');
      TestBed.tick();
      await vi.waitFor(() => {
        expect(scoped.query.isFetching()).toBe(true);
      });

      expect(scoped.query.data()).toBe('a by all');
      await finish(1);
      await vi.waitFor(() => {
        expect(scoped.query.data()).toBe('a by some');
      });
    });

    it('shows nothing of the last record while another one loads', async () => {
      const { id, scoped, finish } = narrowed();
      await finish(0);
      await vi.waitFor(() => {
        expect(scoped.query.data()).toBe('a by all');
      });

      id.set('b');
      TestBed.tick();
      await vi.waitFor(() => {
        expect(scoped.query.isFetching()).toBe(true);
      });

      expect(scoped.query.data()).toBeUndefined();
      await finish(1);
      await vi.waitFor(() => {
        expect(scoped.query.data()).toBe('b by all');
      });
    });
  });
});
