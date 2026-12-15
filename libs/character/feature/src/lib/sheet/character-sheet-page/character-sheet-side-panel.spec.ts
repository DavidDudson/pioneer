import { ApplicationRef, Component } from '@angular/core';
import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { IDLE_SCHEDULER, ShellSearch } from '@pioneer/shared/web';
import { beforeAll, describe, expect, it, onTestFinished, vi } from 'vitest';

import characterMessages from '../../../i18n/en.json';
import { SHEET_SIDE_PANEL } from '../../data/sheet-side-panel';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';
import { openSheet, present } from '../../testing/sheet-page-harness';

/** Stands in for the app's content search, which the character feature may not import. */
// oxlint-disable-next-line @angular-eslint/component-max-inline-declarations -- an empty stand-in, not worth a file
@Component({ selector: 'pio-stub-side-panel', template: '' })
class StubSidePanel {}

/** Idle is now, so the panel loads as soon as the sheet renders. */
const IDLE_NOW = {
  provide: IDLE_SCHEDULER,
  useValue: (task: () => void): void => {
    task();
  },
};

const WITH_PANEL = [
  IDLE_NOW,
  { provide: SHEET_SIDE_PANEL, useValue: async (): Promise<Type<unknown>> => StubSidePanel },
];

/** A panel loader that keeps how many times the host asked for the panel. */
class CountingLoader {
  public calls = 0;
  private readonly result: () => Promise<Type<unknown>>;

  public constructor(result: () => Promise<Type<unknown>>) {
    this.result = result;
  }

  /** Bound, so it can be provided as the loader function itself. */
  public readonly load = async (): Promise<Type<unknown>> => {
    this.calls += 1;

    return this.result();
  };
}

/** A loader that always fails, as when the app is offline. */
const offlineLoader = (): CountingLoader =>
  new CountingLoader(async () => {
    throw new Error('offline');
  });

/** Lets every microtask in which the host handles a loader's result run: the host's load is not an Angular pending task, so `whenStable` alone resolves too early. */
async function settle(): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });
  await TestBed.inject(ApplicationRef).whenStable();
}

/** The `<dialog>` methods and `ResizeObserver` the drawer docks with are missing from jsdom. */
function fakeBrowser(): void {
  for (const [name, open] of [
    ['show', true],
    ['showModal', true],
    ['close', false],
  ] as const) {
    Object.defineProperty(HTMLDialogElement.prototype, name, {
      configurable: true,
      value(this: HTMLDialogElement): void {
        this.toggleAttribute('open', open);
      },
    });
  }

  vi.stubGlobal(
    'ResizeObserver',
    class {
      // A browser API with no state to read: only that the drawer observes is behaviour.
      public readonly observe = vi.fn<() => void>();
      public readonly disconnect = vi.fn<() => void>();
      public readonly unobserve = vi.fn<() => void>();
    },
  );
  onTestFinished(() => {
    vi.unstubAllGlobals();

    for (const name of ['show', 'showModal', 'close']) {
      Reflect.deleteProperty(HTMLDialogElement.prototype, name);
    }
  });
}

/** Opens the drawer the way a link does: by putting it in the address. */
const openDrawer = async (): Promise<void> => {
  const router = TestBed.inject(Router);
  await router.navigateByUrl(`${router.url}?drawer=open`);
};

describe('CharacterSheetPage side panel', () => {
  beforeAll(async () => {
    await prebuildServerStateTesting([]);
  }, PREBUILD_TIMEOUT);

  it('offers no side panel, and leaves the shell search, when the app provides none', async () => {
    const { root } = await openSheet(undefined, { providers: [IDLE_NOW] });

    expect(root.querySelector('pio-stub-side-panel')).toBeNull();
    expect(TestBed.inject(ShellSearch).hidden()).toBe(false);
  });

  it('loads the app side panel into the drawer and hides the shell search', async () => {
    await openSheet(undefined, { providers: WITH_PANEL });

    await vi.waitFor(() => {
      expect(TestBed.inject(ShellSearch).hidden()).toBe(true);
    });
  });

  it('opens the drawer from the address, keeps it there and closes it with Escape', async () => {
    fakeBrowser();
    const { root } = await openSheet(undefined, { providers: WITH_PANEL });
    const router = TestBed.inject(Router);
    await vi.waitFor(() => {
      expect(TestBed.inject(ShellSearch).hidden()).toBe(true);
    });
    expect(root.querySelector('aside[aria-labelledby]')).toBeNull();

    await openDrawer();
    await vi.waitFor(() => {
      expect(router.url).toContain('drawer=open');
    });
    const panel = await vi.waitFor(() => present(root.querySelector('aside[aria-labelledby]')));
    expect(panel.querySelector('h2')?.textContent.trim()).toBe(characterMessages.sheet.sidePanel.title);
    expect(panel.querySelector('pio-stub-side-panel')).not.toBeNull();

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      expect(router.url).not.toContain('drawer');
    });
    expect(root.querySelector('aside[aria-labelledby]')).toBeNull();
  });

  it('keeps the shell search and shows no panel when the panel fails to load', async () => {
    const loader = offlineLoader();

    const { root } = await openSheet(undefined, {
      providers: [IDLE_NOW, { provide: SHEET_SIDE_PANEL, useValue: loader.load }],
    });

    await vi.waitFor(() => {
      expect(loader.calls).toBe(1);
    });
    await settle();
    expect(TestBed.inject(ShellSearch).hidden()).toBe(false);
    expect(root.querySelector('pio-stub-side-panel')).toBeNull();
  });

  it('opens no empty drawer when the panel fails to load', async () => {
    fakeBrowser();
    const loader = offlineLoader();

    const { root } = await openSheet(undefined, {
      providers: [IDLE_NOW, { provide: SHEET_SIDE_PANEL, useValue: loader.load }],
    });

    await TestBed.inject(Router).navigateByUrl(`${TestBed.inject(Router).url}?drawer=open`);
    await vi.waitFor(() => {
      expect(loader.calls).toBe(1);
    });
    await settle();

    expect(root.querySelector('aside[aria-labelledby]')).toBeNull();
  });

  it('does not hide the shell search for a panel that arrives after the sheet is left', async () => {
    const { promise: late, resolve: arrive } = Promise.withResolvers<Type<unknown>>();
    const loader = new CountingLoader(async () => late);

    const { harness } = await openSheet(undefined, {
      providers: [IDLE_NOW, { provide: SHEET_SIDE_PANEL, useValue: loader.load }],
    });

    await vi.waitFor(() => {
      expect(loader.calls).toBe(1);
    });

    harness.fixture.destroy();
    arrive(StubSidePanel);
    // The sheet is gone, so there is nothing for the application to stabilise: only the host's late load has to run.
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(TestBed.inject(ShellSearch).hidden()).toBe(false);
  });

  it('waits for the browser to be idle before loading the panel', async () => {
    const idleTasks: Array<() => void> = [];
    const loader = new CountingLoader(async () => StubSidePanel);
    await openSheet(undefined, {
      providers: [
        {
          provide: IDLE_SCHEDULER,
          useValue: (task: () => void): void => {
            idleTasks.push(task);
          },
        },
        { provide: SHEET_SIDE_PANEL, useValue: loader.load },
      ],
    });
    expect(loader.calls).toBe(0);

    for (const task of idleTasks) {
      task();
    }

    await vi.waitFor(() => {
      expect(TestBed.inject(ShellSearch).hidden()).toBe(true);
    });
    expect(loader.calls).toBe(1);
  });

  it('shows the shell search again once the sheet is left', async () => {
    const { harness } = await openSheet(undefined, { providers: WITH_PANEL });
    await vi.waitFor(() => {
      expect(TestBed.inject(ShellSearch).hidden()).toBe(true);
    });

    harness.fixture.destroy();

    expect(TestBed.inject(ShellSearch).hidden()).toBe(false);
  });
});
