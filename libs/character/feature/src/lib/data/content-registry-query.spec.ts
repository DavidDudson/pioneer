import { TestBed } from '@angular/core/testing';
import { ContentLoader } from '@pioneer/rules/data-access';
import { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentKind } from '@pioneer/rules/sdk';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { describe, expect, it, vi } from 'vitest';

import { ContentPriority, injectContentRegistry } from './content-registry-query';
import { SheetContentGate } from './sheet-content-gate';

/** A loader that keeps how many times the registry was loaded and warmed. */
class FakeContentLoader {
  public registryLoads = 0;
  public warms = 0;

  public async registry(): Promise<ContentRegistry> {
    this.registryLoads += 1;

    return new ContentRegistry();
  }

  public async warm(): Promise<void> {
    this.warms += 1;
  }
}

/** The sheet's gate and the loader a test watches. */
interface Loaded {
  gate: SheetContentGate;
  loader: FakeContentLoader;
}

/** Runs `injectContentRegistry` in an injection context, with the sheet's gate when `gated`. */
function load(gated: boolean, priority: ContentPriority, enabled: () => boolean = () => true): Loaded {
  const gate = new SheetContentGate();
  const loader = new FakeContentLoader();

  TestBed.configureTestingModule({
    providers: [
      provideTanStackQuery(new QueryClient()),
      { provide: ContentLoader, useValue: loader },
      ...(gated ? [{ provide: SheetContentGate, useValue: gate }] : []),
    ],
  });
  TestBed.runInInjectionContext(() => injectContentRegistry([ContentKind.Spell], enabled, priority));
  TestBed.tick();

  return { gate, loader };
}

describe(injectContentRegistry, () => {
  it('holds a section back until the sheet releases its gate', async () => {
    const { gate, loader } = load(true, ContentPriority.Section);

    expect(loader).toMatchObject({ registryLoads: 0, warms: 0 });

    gate.release();
    TestBed.tick();

    await vi.waitFor(() => {
      expect(loader).toMatchObject({ registryLoads: 1, warms: 1 });
    });
  });

  it('loads the registry the engine reads at once', async () => {
    const { loader } = load(true, ContentPriority.Engine);

    await vi.waitFor(() => {
      expect(loader).toMatchObject({ registryLoads: 1, warms: 1 });
    });
  });

  it('loads nothing while the registry is not enabled, whatever the gate and priority', () => {
    const { gate, loader } = load(true, ContentPriority.Engine, () => false);
    gate.release();
    TestBed.tick();

    expect(loader).toMatchObject({ registryLoads: 0, warms: 0 });
  });

  it('stays released once released', () => {
    const gate = new SheetContentGate();

    expect(gate.released()).toBe(false);

    gate.release();

    expect(gate.released()).toBe(true);
  });

  it('loads a section at once off the sheet, where there is no gate', async () => {
    const { loader } = load(false, ContentPriority.Section);

    await vi.waitFor(() => {
      expect(loader.registryLoads).toBe(1);
    });
  });
});
