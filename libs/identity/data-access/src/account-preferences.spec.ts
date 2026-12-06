import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DistanceUnit, Locale } from '@pioneer/shared/kernel';
import { ApiError, LocalePreferences } from '@pioneer/shared/web';
import type { DisplayChoices } from '@pioneer/shared/web';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { describe, expect, it, vi } from 'vitest';

import { AccountPreferences } from './account-preferences';
import { SessionStore } from './session-store';

/** The `/api/me` body of a signed-in user. */
interface MeBody {
  readonly id: string;
  readonly displayName: string;
  readonly emailVerified: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** The `/api/me/preferences` body. */
interface PreferencesBody {
  readonly distanceUnit: string;
}

const amiri: MeBody = {
  id: '8f6d2c1a-0b3e-4f5a-9c7d-1e2f3a4b5c6d',
  displayName: 'Amiri',
  emailVerified: false,
  createdAt: '2026-10-09T08:00:00.000Z',
  updatedAt: '2026-10-09T08:00:00.000Z',
};

const unauthorized = {
  type: 'unauthorized',
  title: 'Unauthorized',
  status: 401,
  message: { key: 'problem.unauthorized' },
};

const metresOnly: PreferencesBody = { distanceUnit: 'metres' };

/** A body the server answers a read or a save with: any of the choices it holds. */
interface SavedBody {
  readonly uiLocale?: string;
  readonly distanceUnit?: string;
}

/** What the shell is showing: the choices adopted, or `undefined` for the defaults. */
type Showing = DisplayChoices | undefined;

/** The shell's `LocalePreferences`, keeping what it was told instead of recording calls. */
class FakeLocalePreferences {
  public showing: Showing;
  /** The language a signed-out visitor chose in this browser. */
  public visitorLanguage: Locale | undefined;
  /** Adopting and resetting in the order they finished. */
  public readonly finished: Array<'adopt' | 'reset'> = [];
  /** While set, the next adopt waits for it. */
  public hold: Promise<void> | undefined;

  public readonly adopt = async (choices: DisplayChoices): Promise<void> => {
    await this.hold;
    this.hold = undefined;
    this.showing = choices;
    this.finished.push('adopt');
  };

  public readonly reset = async (): Promise<void> => {
    this.showing = undefined;
    this.finished.push('reset');
  };

  public readonly chooseAsVisitor = async (locale: Locale): Promise<void> => {
    this.visitorLanguage = locale;
  };

  public readonly forgetVisitor = (): void => {
    this.visitorLanguage = undefined;
  };
}

/** What the account's choices look like once adopted: only what it holds, the rest left to the defaults. */
function showing(choices: Partial<DisplayChoices>): DisplayChoices {
  return {
    ui: undefined,
    content: undefined,
    distanceUnit: undefined,
    bodyFont: undefined,
    monoFont: undefined,
    ...choices,
  };
}

/** Choices this browser had cached before the account answered. */
const CACHED: DisplayChoices = showing({ distanceUnit: DistanceUnit.Feet });

interface Harness {
  readonly preferences: AccountPreferences;
  readonly http: HttpTestingController;
  readonly locale: FakeLocalePreferences;
}

function setup(): Harness {
  const locale = new FakeLocalePreferences();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideTanStackQuery(new QueryClient({ defaultOptions: { queries: { retry: false } } })),
      { provide: LocalePreferences, useValue: locale },
    ],
  });

  return { preferences: TestBed.inject(AccountPreferences), http: TestBed.inject(HttpTestingController), locale };
}

const SAVE = { method: 'PATCH', url: '/api/me/preferences' } as const;
const UNAVAILABLE = { status: 503, statusText: 'Unavailable' };

/** Answers `/api/me`, as the signed-in `user` or, with none, as signed out. */
async function signedInAs(http: HttpTestingController, user: MeBody | undefined): Promise<void> {
  await vi.waitFor(() => {
    const me = http.expectOne('/api/me');

    if (user === undefined) {
      me.flush(unauthorized, { status: 401, statusText: 'Unauthorized' });
    } else {
      me.flush(user);
    }
  });
}

/** Answers the request for the account's preferences. */
async function answerPreferences(http: HttpTestingController, answer: SavedBody): Promise<void> {
  await vi.waitFor(() => {
    http.expectOne('/api/me/preferences').flush(answer);
  });
}

/** Answers the save under way with `answer`, or, with none, as a server that cannot save. */
async function answerSave(http: HttpTestingController, answer?: SavedBody): Promise<void> {
  await vi.waitFor(() => {
    const request = http.expectOne(SAVE);

    if (answer === undefined) {
      request.flush({}, UNAVAILABLE);
    } else {
      request.flush(answer);
    }
  });
}

/** Loads preferences for a signed-in user, answering with `answer`. */
async function loadedAs(
  preferences: AccountPreferences,
  http: HttpTestingController,
  answer: PreferencesBody,
): Promise<void> {
  const loading = preferences.load();
  await signedInAs(http, amiri);
  await answerPreferences(http, answer);
  await loading;
}

/** Signs the user out and waits for the shell to go back to the defaults. */
async function signOut(locale: FakeLocalePreferences): Promise<void> {
  await TestBed.inject(SessionStore).signedOut();
  await vi.waitFor(() => {
    TestBed.tick();
    expect(locale.finished).toContain('reset');
  });
}

describe(AccountPreferences, () => {
  it('shows a signed-in user their account preferences, defaults for what they never chose', async () => {
    const { preferences, http, locale } = setup();
    await loadedAs(preferences, http, metresOnly);

    expect(locale.showing).toStrictEqual(showing({ distanceUnit: DistanceUnit.Metres }));
  });

  it('gives signed-out visitors the defaults without asking for preferences', async () => {
    const { preferences, http, locale } = setup();
    locale.showing = CACHED;
    const loading = preferences.load();
    await signedInAs(http, undefined);
    await loading;

    http.expectNone('/api/me/preferences');
    expect(locale.showing).toBeUndefined();
  });

  it('keeps the cached choices when the server cannot answer', async () => {
    const { preferences, http, locale } = setup();
    locale.showing = CACHED;
    const loading = preferences.load();
    await signedInAs(http, amiri);
    await vi.waitFor(() => {
      http.expectOne('/api/me/preferences').flush({}, UNAVAILABLE);
    });
    await loading;

    expect(locale.showing).toBe(CACHED);
  });

  it("keeps a signed-out visitor's language in the browser, not on an account", async () => {
    const { preferences, http, locale } = setup();
    const choosing = preferences.chooseLanguage(Locale.English);
    await signedInAs(http, undefined);
    await choosing;

    expect(locale.visitorLanguage).toBe(Locale.English);
    http.expectNone('/api/me/preferences');
  });

  it("forgets the visitor's language once the account has saved its own choice", async () => {
    const { preferences, http, locale } = setup();
    locale.visitorLanguage = Locale.French;
    const updating = preferences.update({ uiLocale: Locale.English });

    await vi.waitFor(() => {
      expect(locale.visitorLanguage).toBe(Locale.French);
      http.expectOne(SAVE).flush({ uiLocale: 'en' });
    });
    await updating;

    expect(locale.visitorLanguage).toBeUndefined();
  });

  it("keeps the visitor's language when the account cannot save its choice", async () => {
    const { preferences, http, locale } = setup();
    locale.visitorLanguage = Locale.French;
    const updating = preferences.update({ uiLocale: Locale.English });
    await answerSave(http);

    await expect(updating).rejects.toBeInstanceOf(ApiError);
    expect(locale.visitorLanguage).toBe(Locale.French);
  });

  it('shows a change at once, then what the account saved', async () => {
    const { preferences, http, locale } = setup();
    const updating = preferences.update({ uiLocale: Locale.English });

    await vi.waitFor(() => {
      expect(locale.showing).toStrictEqual(showing({ ui: Locale.English }));
      const request = http.expectOne(SAVE);
      expect(request.request.body).toStrictEqual({ uiLocale: 'en' });
      request.flush({ ...metresOnly, uiLocale: 'en' });
    });
    await updating;

    expect(locale.showing).toStrictEqual(showing({ ui: Locale.English, distanceUnit: DistanceUnit.Metres }));
  });

  it('puts what the account saved back when it cannot save a change', async () => {
    const { preferences, http, locale } = setup();
    await loadedAs(preferences, http, metresOnly);
    const answering = answerSave(http);

    await expect(preferences.update({ uiLocale: Locale.English })).rejects.toBeInstanceOf(ApiError);
    await answering;
    expect(locale.showing).toStrictEqual(showing({ distanceUnit: DistanceUnit.Metres }));
  });

  it('saves one change at a time, in order', async () => {
    const { preferences, http } = setup();
    const first = preferences.update({ distanceUnit: DistanceUnit.Metres });
    const second = preferences.update({ distanceUnit: DistanceUnit.Feet });

    await vi.waitFor(() => {
      const [pending, ...others] = http.match(SAVE);
      expect(others).toHaveLength(0);
      expect(pending?.request.body).toStrictEqual({ distanceUnit: 'metres' });
      pending?.flush(metresOnly);
    });
    await first;
    await vi.waitFor(() => {
      const request = http.expectOne(SAVE);
      expect(request.request.body).toStrictEqual({ distanceUnit: 'feet' });
      request.flush({ distanceUnit: 'feet' });
    });
    await second;
  });

  it('goes back to the defaults when the user signs out', async () => {
    const { preferences, http, locale } = setup();
    await loadedAs(preferences, http, metresOnly);
    expect(locale.showing).toStrictEqual(showing({ distanceUnit: DistanceUnit.Metres }));

    await signOut(locale);

    expect(locale.showing).toBeUndefined();
  });

  it('drops preferences that arrive after the user signed out', async () => {
    const { preferences, http, locale } = setup();
    const loading = preferences.load();
    await signedInAs(http, amiri);
    const request = await vi.waitFor(() => http.expectOne('/api/me/preferences'));

    await signOut(locale);
    request.flush(metresOnly);
    await loading;

    expect(locale.showing).toBeUndefined();
  });

  it('leaves the defaults showing when a save finds the session gone', async () => {
    const { preferences, http, locale } = setup();
    await loadedAs(preferences, http, metresOnly);

    const answering = (async (): Promise<void> => {
      const request = await vi.waitFor(() => http.expectOne(SAVE));
      await signOut(locale);
      request.flush(unauthorized, { status: 401, statusText: 'Unauthorized' });
    })();

    await expect(preferences.update({ uiLocale: Locale.English })).rejects.toBeInstanceOf(ApiError);
    await answering;
    expect(locale.showing).toBeUndefined();
  });

  it('keeps a change made while the preferences were still loading', async () => {
    const { preferences, http, locale } = setup();
    const loading = preferences.load();
    await signedInAs(http, amiri);
    const load = await vi.waitFor(() => http.expectOne('/api/me/preferences'));

    const updating = preferences.update({ uiLocale: Locale.English });
    await answerSave(http, { uiLocale: 'en' });
    await updating;
    load.flush(metresOnly);
    await loading;

    expect(locale.showing).toStrictEqual(showing({ ui: Locale.English }));
  });

  it('lets a locale switch under way finish before signing out resets it', async () => {
    const { preferences, http, locale } = setup();
    const { promise: switched, resolve: finishSwitch } = Promise.withResolvers<undefined>();
    locale.hold = switched;
    const loading = preferences.load();
    await signedInAs(http, amiri);
    await answerPreferences(http, metresOnly);

    await TestBed.inject(SessionStore).signedOut();
    TestBed.tick();
    expect(locale.finished).toStrictEqual([]);
    finishSwitch(undefined);
    await loading;

    await vi.waitFor(() => {
      TestBed.tick();
      expect(locale.finished).toStrictEqual(['adopt', 'reset']);
    });
  });
});
