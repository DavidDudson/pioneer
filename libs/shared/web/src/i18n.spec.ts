import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';

import { provideI18n } from './i18n';
import type { CountsLoadedKeys } from './remember-loaded-languages';

const messages = {
  greeting: "Hello {name}, welcome to Paizo's world",
  characters: '{count, plural, =0 {No characters} one {# character} other {# characters}}',
  nested: { label: 'Nested' },
};

async function setup(): Promise<TranslocoService> {
  TestBed.configureTestingModule({ providers: [provideI18n({ en: async () => messages })] });
  // The source locale loads in an app initializer, before anything renders.
  await TestBed.inject(ApplicationInitStatus).donePromise;

  return TestBed.inject(TranslocoService);
}

/** The service's `isLoadedTranslation`, which Transloco's typings hide. */
function loadedKeys(i18n: TranslocoService): CountsLoadedKeys {
  const instance: object = i18n;

  // SAFETY: Transloco defines `isLoadedTranslation` on the service at runtime; only its typings hide it.
  return instance as CountsLoadedKeys;
}

describe(provideI18n, () => {
  it.each([
    {
      name: 'formats ICU params and keeps plain apostrophes',
      key: 'greeting',
      params: { name: 'Ezren' },
      expected: "Hello Ezren, welcome to Paizo's world",
    },
    { name: 'formats an ICU plural of none', key: 'characters', params: { count: 0 }, expected: 'No characters' },
    { name: 'formats an ICU plural of one', key: 'characters', params: { count: 1 }, expected: '1 character' },
    { name: 'formats an ICU plural of many', key: 'characters', params: { count: 12 }, expected: '12 characters' },
    { name: 'flattens nested messages into dotted keys', key: 'nested.label', params: {}, expected: 'Nested' },
  ])('$name', async ({ key, params, expected }) => {
    const i18n = await setup();
    expect(i18n.translate(key, params)).toBe(expected);
  });

  it('remembers the keys of a loaded language instead of counting them again', async () => {
    const i18n = await setup();
    const loaded = loadedKeys(i18n);
    const first = loaded.isLoadedTranslation('en');
    expect(first).toBeGreaterThan(0);

    // Messages are only ever added, so a later count would be larger; the remembered one is not.
    i18n.setTranslation({ added: 'Added' }, 'en', { merge: true });

    expect(loaded.isLoadedTranslation('en')).toBe(first);
  });

  it('does not take a language with no messages for loaded', async () => {
    const i18n = await setup();
    expect(loadedKeys(i18n).isLoadedTranslation('es')).toBe(0);
  });

  it('shows messages pseudo-localised in a development build on request', async () => {
    const i18n = await setup();
    await firstValueFrom(i18n.load('en-XA'));
    i18n.setActiveLang('en-XA');
    expect(i18n.translate('nested.label')).toContain('Ñéšţéð');
    expect(i18n.translate('characters', { count: 2 })).toContain('2 ');
  });
});
