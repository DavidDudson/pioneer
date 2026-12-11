import {
  ApplicationInitStatus,
  createEnvironmentInjector,
  EnvironmentInjector,
  runInInjectionContext,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import type { Translation } from '@jsverse/transloco';
import { describe, expect, it } from 'vitest';

import { provideI18n } from './i18n';
import { loadMessageScopes, loadWithMessages, provideMessageScope } from './message-scope';

/** An app with an empty source locale, ready before anything renders. */
async function booted(): Promise<TranslocoService> {
  TestBed.configureTestingModule({ providers: [provideI18n({ en: async () => ({}) })] });
  await TestBed.inject(ApplicationInitStatus).donePromise;

  return TestBed.inject(TranslocoService);
}

describe(loadMessageScopes, () => {
  it('loads each scope under its own key, with no route injector', async () => {
    const i18n = await booted();

    await loadMessageScopes(i18n, [
      { scope: 'first', messages: { en: async (): Promise<Translation> => ({ greeting: 'Hello {name}' }) } },
      { scope: 'second', messages: { en: async (): Promise<Translation> => ({ farewell: 'Bye' }) } },
    ]);

    expect(i18n.translate('first.greeting', { name: 'Kyra' })).toBe('Hello Kyra');
    expect(i18n.translate('second.farewell')).toBe('Bye');
  });

  it('resolves at once when there are no scopes', async () => {
    await booted();

    await expect(loadMessageScopes(TestBed.inject(TranslocoService), [])).resolves.toBeUndefined();
  });
});

describe(loadWithMessages, () => {
  it('loads the route scope together with the route code', async () => {
    await booted();
    let fetched = 0;

    const scopeMessages = async (): Promise<Translation> => {
      fetched += 1;

      return { greeting: 'Hello {name}' };
    };

    // Stands in for the injector the router creates for a route's `providers`.
    const routeInjector = createEnvironmentInjector(
      [provideMessageScope('demo', { en: scopeMessages })],
      TestBed.inject(EnvironmentInjector),
    );

    const loaded = await runInInjectionContext(
      routeInjector,
      loadWithMessages(async () => 'component'),
    );

    expect(loaded).toBe('component');
    // Also fetched as the `en` fallback; the module import is cached, so this costs nothing.
    expect(fetched).toBeGreaterThan(0);
    expect(TestBed.inject(TranslocoService).translate('demo.greeting', { name: 'Kyra' })).toBe('Hello Kyra');
  });

  it('loads code alone when the route has no scope', async () => {
    await booted();

    const loaded = await TestBed.runInInjectionContext(loadWithMessages(async () => 'component'));
    expect(loaded).toBe('component');
  });
});
