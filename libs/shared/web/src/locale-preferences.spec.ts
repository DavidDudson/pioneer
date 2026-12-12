import { ApplicationInitStatus, DOCUMENT, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import type { LoadOptions, Translation } from '@jsverse/transloco';
import { BodyFont, DistanceUnit, Locale, MonoFont } from '@pioneer/shared/kernel';
import { throwError } from 'rxjs';
import type { Observable } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { provideI18n } from './i18n';
import type { RootLocaleMessages } from './i18n';
import { LocalePreferences, PREFERENCE_STORAGE } from './locale-preferences';

const STORAGE_KEY = 'pioneer.locale';
const VISITOR_KEY = 'pioneer.locale.visitor';

const ENGLISH: RootLocaleMessages = { en: async () => ({ hello: 'Hello' }) };

const ENGLISH_AND_GERMAN: RootLocaleMessages = {
  en: async () => ({ hello: 'Hello' }),
  de: async () => ({ hello: 'Hallo' }),
};

const ENGLISH_GERMAN_AND_FRENCH: RootLocaleMessages = {
  ...ENGLISH_AND_GERMAN,
  fr: async () => ({ hello: 'Bonjour' }),
};

/** A Transloco whose loads fail once the network drops: the loader seam, since a loaded language never asks again. */
@Injectable()
class DroppingTransloco extends TranslocoService {
  public offline = false;

  public override load(path: string, options?: LoadOptions): Observable<Translation> {
    return this.offline ? throwError(() => new Error('offline')) : super.load(path, options);
  }
}

async function setup(
  storage: Storage | undefined = localStorage,
  loaders: RootLocaleMessages = ENGLISH,
): Promise<LocalePreferences> {
  TestBed.configureTestingModule({
    providers: [provideI18n(loaders), { provide: PREFERENCE_STORAGE, useValue: storage }],
  });
  await TestBed.inject(ApplicationInitStatus).donePromise;

  return TestBed.inject(LocalePreferences);
}

describe(LocalePreferences, () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'languages');
  });

  it('shows the defaults with nothing cached, and applies the locale before bootstrap', async () => {
    const preferences = await setup();
    const root = TestBed.inject(DOCUMENT).documentElement;

    expect([preferences.ui(), preferences.content(), preferences.distanceUnit()]).toStrictEqual(['en', 'en', 'feet']);
    expect(TestBed.inject(TranslocoService).translate('hello')).toBe('Hello');
    expect(root.lang).toBe('en');
    expect(root.dir).toBe('ltr');
  });

  it('follows an unchosen content locale to the UI locale and falls back to en per key', async () => {
    const preferences = await setup(localStorage, {
      en: async () => ({ hello: 'Hello', only: 'English only' }),
      de: async () => ({ hello: 'Hallo' }),
    });

    const i18n = TestBed.inject(TranslocoService);
    const root = TestBed.inject(DOCUMENT).documentElement;

    await preferences.adopt({ ui: Locale.German });

    expect([preferences.ui(), preferences.content(), root.lang]).toStrictEqual(['de', 'de', 'de']);
    expect(i18n.translate('hello')).toBe('Hallo');
    expect(i18n.translate('only')).toBe('English only');

    await preferences.adopt({ ui: Locale.German, content: Locale.English });

    expect(preferences.content()).toBe('en');
  });

  it("keeps a visitor's language across a reload, and the account's choice wins over it", async () => {
    const visitor = await setup(localStorage, ENGLISH_AND_GERMAN);
    await visitor.chooseAsVisitor(Locale.German);
    expect(localStorage.getItem(VISITOR_KEY)).toBe('"de"');

    // A reload: a new injector over the same storage.
    TestBed.resetTestingModule();
    const preferences = await setup(localStorage, ENGLISH_AND_GERMAN);
    const i18n = TestBed.inject(TranslocoService);

    expect([preferences.ui(), i18n.translate('hello')]).toStrictEqual(['de', 'Hallo']);

    await preferences.adopt({ ui: Locale.English });
    expect(preferences.ui()).toBe('en');

    await preferences.adopt({});
    expect(preferences.ui()).toBe('de');
  });

  it("forgets the visitor's language when the account chooses one", async () => {
    const preferences = await setup(localStorage, ENGLISH_AND_GERMAN);
    await preferences.chooseAsVisitor(Locale.German);

    preferences.forgetVisitor();
    await preferences.reset();

    expect(preferences.ui()).toBe('en');
    expect(localStorage.getItem(VISITOR_KEY)).toBeNull();
  });

  it.each([
    { languages: ['de-AT', 'en'], shown: 'de' },
    { languages: ['ja', 'fr-CA', 'de'], shown: 'fr' },
    { languages: ['ja', 'pt-BR'], shown: 'en' },
    { languages: [], shown: 'en' },
  ])("seeds the language from the browser's $languages without storing it", async ({ languages, shown }) => {
    Object.defineProperty(navigator, 'languages', { value: languages, configurable: true });
    const preferences = await setup(localStorage, ENGLISH_GERMAN_AND_FRENCH);

    expect([preferences.ui(), preferences.content()]).toStrictEqual([shown, shown]);
    expect(localStorage.getItem(VISITOR_KEY)).toBeNull();

    await preferences.adopt({});
    expect(preferences.ui()).toBe(shown);

    await preferences.chooseAsVisitor(Locale.English);
    expect(preferences.ui()).toBe('en');
  });

  it('lets a stored visitor choice and an account choice beat the browser seed', async () => {
    Object.defineProperty(navigator, 'languages', { value: ['de'], configurable: true });
    localStorage.setItem(VISITOR_KEY, '"fr"');
    const preferences = await setup(localStorage, ENGLISH_GERMAN_AND_FRENCH);

    expect(preferences.ui()).toBe('fr');

    await preferences.adopt({ ui: Locale.English });
    expect(preferences.ui()).toBe('en');

    await preferences.adopt({});
    expect(preferences.ui()).toBe('fr');
  });

  it('shows the thematic fonts by default and tells the CSS which faces to use', async () => {
    const preferences = await setup();
    const root = TestBed.inject(DOCUMENT).documentElement;

    expect([preferences.bodyFont(), preferences.monoFont()]).toStrictEqual(['thematic', 'standard']);
    expect([root.dataset['fontBody'], root.dataset['fontMono']]).toStrictEqual(['thematic', 'standard']);
  });

  it('adopts, applies and caches the font choices', async () => {
    const preferences = await setup();
    const root = TestBed.inject(DOCUMENT).documentElement;

    await preferences.adopt({ bodyFont: BodyFont.OpenDyslexic, monoFont: MonoFont.Typewriter });

    expect([root.dataset['fontBody'], root.dataset['fontMono']]).toStrictEqual(['opendyslexic', 'typewriter']);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(
      JSON.stringify({ bodyFont: 'opendyslexic', monoFont: 'typewriter' }),
    );
  });

  it('ignores unknown cached fonts', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ bodyFont: 'comic-sans', monoFont: 'lexend' }));
    const preferences = await setup();

    expect([preferences.bodyFont(), preferences.monoFont()]).toStrictEqual(['thematic', 'standard']);
  });

  it('starts from the cached choices of the last signed-in user', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ui: 'en', distanceUnit: 'metres' }));
    const preferences = await setup();

    expect(preferences.distanceUnit()).toBe(DistanceUnit.Metres);
  });

  it('ignores unknown cached values and corrupt storage', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ui: 'xx', content: 'yy', distanceUnit: 'cubits' }));
    const unknown = await setup();
    expect([unknown.ui(), unknown.content(), unknown.distanceUnit()]).toStrictEqual(['en', 'en', 'feet']);

    TestBed.resetTestingModule();
    localStorage.setItem(STORAGE_KEY, '{not json');
    const corrupt = await setup();
    expect(corrupt.distanceUnit()).toBe(DistanceUnit.Feet);
  });

  it('adopts account choices, defaults for the rest, and caches them', async () => {
    const preferences = await setup();

    await preferences.adopt({ content: Locale.English, distanceUnit: DistanceUnit.Metres });

    expect(preferences.ui()).toBe(Locale.English);
    expect(preferences.distanceUnit()).toBe(DistanceUnit.Metres);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify({ content: 'en', distanceUnit: 'metres' }));
  });

  it('resets to the defaults and forgets the cache when nobody is signed in', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ distanceUnit: 'metres' }));
    const preferences = await setup();

    await preferences.reset();

    expect(preferences.distanceUnit()).toBe(DistanceUnit.Feet);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('forgets the cache even when the default locale fails to load', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ distanceUnit: 'metres' }));
    TestBed.configureTestingModule({
      providers: [{ provide: TranslocoService, useExisting: DroppingTransloco }, DroppingTransloco],
    });
    const preferences = await setup();
    TestBed.inject(DroppingTransloco).offline = true;

    await expect(preferences.reset()).rejects.toThrow('offline');

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('still works when storage is blocked', async () => {
    const preferences = await setup(undefined);

    await preferences.adopt({ distanceUnit: DistanceUnit.Metres });
    expect(preferences.distanceUnit()).toBe(DistanceUnit.Metres);
    await preferences.reset();
    expect(preferences.distanceUnit()).toBe(DistanceUnit.Feet);
  });
});
