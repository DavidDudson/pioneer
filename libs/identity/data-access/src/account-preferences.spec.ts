import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DistanceUnit, Locale } from '@pioneer/shared/kernel';
import { ApiError, LocalePreferences } from '@pioneer/shared/web';
import type { DisplayChoices } from '@pioneer/shared/web';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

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

interface Harness {
  readonly preferences: AccountPreferences;
  readonly http: HttpTestingController;
  readonly adopt: Mock<(choices: DisplayChoices) => Promise<void>>;
  readonly reset: Mock<() => Promise<void>>;
  readonly chooseAsVisitor: Mock<(locale: Locale) => Promise<void>>;
  readonly forgetVisitor: Mock<() => void>;
}

function setup(): Harness {
  const adopt = vi.fn<(choices: DisplayChoices) => Promise<void>>(async () => undefined);
  const reset = vi.fn<() => Promise<void>>(async () => undefined);
  const chooseAsVisitor = vi.fn<(locale: Locale) => Promise<void>>(async () => undefined);
  const forgetVisitor = vi.fn<() => void>();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideTanStackQuery(new QueryClient({ defaultOptions: { queries: { retry: false } } })),
      { provide: LocalePreferences, useValue: { adopt, reset, chooseAsVisitor, forgetVisitor } },
    ],
  });

  return {
    preferences: TestBed.inject(AccountPreferences),
    http: TestBed.inject(HttpTestingController),
    adopt,
    reset,
    chooseAsVisitor,
    forgetVisitor,
  };
}

/** Answers `/api/me`, then waits for the preferences request. */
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

/** Loads preferences for a signed-in user, answering with `answer`. */
async function loadedAs(
  preferences: AccountPreferences,
  http: HttpTestingController,
  answer: PreferencesBody,
): Promise<void> {
  const loading = preferences.load();
  await signedInAs(http, amiri);
  await vi.waitFor(() => {
    http.expectOne('/api/me/preferences').flush(answer);
  });
  await loading;
}

describe(AccountPreferences, () => {
  it('shows a signed-in user their account preferences, defaults for what they never chose', async () => {
    const { preferences, http, adopt } = setup();
    const loading = preferences.load();
    await signedInAs(http, amiri);
    await vi.waitFor(() => {
      http.expectOne('/api/me/preferences').flush(metresOnly);
    });
    await loading;

    expect(adopt).toHaveBeenLastCalledWith({ ui: undefined, content: undefined, distanceUnit: DistanceUnit.Metres });
  });

  it('gives signed-out visitors the defaults without asking for preferences', async () => {
    const { preferences, http, adopt, reset } = setup();
    const loading = preferences.load();
    await signedInAs(http, undefined);
    await loading;

    http.expectNone('/api/me/preferences');
    expect(reset).toHaveBeenCalledWith();
    expect(adopt).not.toHaveBeenCalled();
  });

  it('keeps the cached choices when the server cannot answer', async () => {
    const { preferences, http, adopt, reset } = setup();
    const loading = preferences.load();
    await signedInAs(http, amiri);
    await vi.waitFor(() => {
      http.expectOne('/api/me/preferences').flush({}, { status: 503, statusText: 'Unavailable' });
    });
    await loading;

    expect(adopt).not.toHaveBeenCalled();
    expect(reset).not.toHaveBeenCalled();
  });

  it("keeps a signed-out visitor's language in the browser, not on an account", async () => {
    const { preferences, http, chooseAsVisitor, forgetVisitor } = setup();
    const choosing = preferences.chooseLanguage(Locale.English);

    await vi.waitFor(() => {
      http.expectOne('/api/me').flush(unauthorized, { status: 401, statusText: 'Unauthorized' });
    });
    await choosing;

    expect(chooseAsVisitor).toHaveBeenCalledWith(Locale.English);
    expect(forgetVisitor).not.toHaveBeenCalled();
    http.expectNone('/api/me/preferences');
  });

  it("forgets the visitor's language once the account has saved its own choice", async () => {
    const { preferences, http, forgetVisitor } = setup();
    const updating = preferences.update({ uiLocale: Locale.English });

    await vi.waitFor(() => {
      expect(forgetVisitor).not.toHaveBeenCalled();
      http.expectOne({ method: 'PATCH', url: '/api/me/preferences' }).flush({ uiLocale: 'en' });
    });
    await updating;

    expect(forgetVisitor).toHaveBeenCalledTimes(1);
  });

  it("keeps the visitor's language when the account cannot save its choice", async () => {
    const { preferences, http, forgetVisitor } = setup();
    const updating = preferences.update({ uiLocale: Locale.English });

    await vi.waitFor(() => {
      http
        .expectOne({ method: 'PATCH', url: '/api/me/preferences' })
        .flush({}, { status: 503, statusText: 'Unavailable' });
    });

    await expect(updating).rejects.toBeInstanceOf(ApiError);
    expect(forgetVisitor).not.toHaveBeenCalled();
  });

  it('shows a change at once, then what the account saved', async () => {
    const { preferences, http, adopt } = setup();
    const updating = preferences.update({ uiLocale: Locale.English });

    await vi.waitFor(() => {
      expect(adopt).toHaveBeenLastCalledWith({ ui: Locale.English, content: undefined, distanceUnit: undefined });
      const request = http.expectOne({ method: 'PATCH', url: '/api/me/preferences' });
      expect(request.request.body).toStrictEqual({ uiLocale: 'en' });
      request.flush({ ...metresOnly, uiLocale: 'en' });
    });
    await updating;

    expect(adopt).toHaveBeenLastCalledWith({
      ui: Locale.English,
      content: undefined,
      distanceUnit: DistanceUnit.Metres,
    });
  });

  it('puts what the account saved back when it cannot save a change', async () => {
    const { preferences, http, adopt } = setup();
    await loadedAs(preferences, http, metresOnly);

    const answering = vi.waitFor(() => {
      http
        .expectOne({ method: 'PATCH', url: '/api/me/preferences' })
        .flush({}, { status: 503, statusText: 'Unavailable' });
    });

    await expect(preferences.update({ uiLocale: Locale.English })).rejects.toBeInstanceOf(ApiError);
    await answering;
    expect(adopt).toHaveBeenLastCalledWith({ ui: undefined, content: undefined, distanceUnit: DistanceUnit.Metres });
  });

  it('saves one change at a time, in order', async () => {
    const { preferences, http } = setup();
    const first = preferences.update({ distanceUnit: DistanceUnit.Metres });
    const second = preferences.update({ distanceUnit: DistanceUnit.Feet });

    await vi.waitFor(() => {
      const [pending, ...others] = http.match({ method: 'PATCH', url: '/api/me/preferences' });
      expect(others).toHaveLength(0);
      expect(pending?.request.body).toStrictEqual({ distanceUnit: 'metres' });
      pending?.flush(metresOnly);
    });
    await first;
    await vi.waitFor(() => {
      const request = http.expectOne({ method: 'PATCH', url: '/api/me/preferences' });
      expect(request.request.body).toStrictEqual({ distanceUnit: 'feet' });
      request.flush({ distanceUnit: 'feet' });
    });
    await second;
  });

  it('goes back to the defaults when the user signs out', async () => {
    const { preferences, http, reset } = setup();
    await loadedAs(preferences, http, metresOnly);
    expect(reset).not.toHaveBeenCalled();

    await TestBed.inject(SessionStore).signedOut();
    await vi.waitFor(() => {
      TestBed.tick();
      expect(reset).toHaveBeenCalledWith();
    });
  });

  it('drops preferences that arrive after the user signed out', async () => {
    const { preferences, http, adopt, reset } = setup();
    const loading = preferences.load();
    await signedInAs(http, amiri);
    const request = await vi.waitFor(() => http.expectOne('/api/me/preferences'));

    await TestBed.inject(SessionStore).signedOut();
    await vi.waitFor(() => {
      TestBed.tick();
      expect(reset).toHaveBeenCalledWith();
    });
    request.flush(metresOnly);
    await loading;

    expect(adopt).not.toHaveBeenCalled();
  });

  it('leaves the defaults showing when a save finds the session gone', async () => {
    const { preferences, http, adopt, reset } = setup();
    await loadedAs(preferences, http, metresOnly);
    let adopted = 0;

    const answering = (async (): Promise<void> => {
      const request = await vi.waitFor(() => http.expectOne({ method: 'PATCH', url: '/api/me/preferences' }));
      await TestBed.inject(SessionStore).signedOut();
      await vi.waitFor(() => {
        TestBed.tick();
        expect(reset).toHaveBeenCalledWith();
      });
      adopted = adopt.mock.calls.length;
      request.flush(unauthorized, { status: 401, statusText: 'Unauthorized' });
    })();

    await expect(preferences.update({ uiLocale: Locale.English })).rejects.toBeInstanceOf(ApiError);
    await answering;
    expect(adopt).toHaveBeenCalledTimes(adopted);
  });

  it('keeps a change made while the preferences were still loading', async () => {
    const { preferences, http, adopt } = setup();
    const loading = preferences.load();
    await signedInAs(http, amiri);
    const load = await vi.waitFor(() => http.expectOne('/api/me/preferences'));

    const updating = preferences.update({ uiLocale: Locale.English });
    await vi.waitFor(() => {
      http.expectOne({ method: 'PATCH', url: '/api/me/preferences' }).flush({ uiLocale: 'en' });
    });
    await updating;
    load.flush(metresOnly);
    await loading;

    expect(adopt).toHaveBeenLastCalledWith({ ui: Locale.English, content: undefined, distanceUnit: undefined });
  });

  it('lets a locale switch under way finish before signing out resets it', async () => {
    const { preferences, http, adopt, reset } = setup();
    const order: Array<string> = [];
    const { promise: switched, resolve: finishSwitch } = Promise.withResolvers<undefined>();
    adopt.mockImplementationOnce(async () => {
      await switched;
      order.push('adopt');
    });
    reset.mockImplementation(async () => {
      order.push('reset');
    });
    const loading = preferences.load();
    await signedInAs(http, amiri);
    await vi.waitFor(() => {
      http.expectOne('/api/me/preferences').flush(metresOnly);
    });
    await vi.waitFor(() => {
      expect(adopt).toHaveBeenCalledWith({ ui: undefined, content: undefined, distanceUnit: DistanceUnit.Metres });
    });

    await TestBed.inject(SessionStore).signedOut();
    TestBed.tick();
    expect(reset).not.toHaveBeenCalled();
    finishSwitch(undefined);
    await loading;

    await vi.waitFor(() => {
      TestBed.tick();
      expect(order).toStrictEqual(['adopt', 'reset']);
    });
  });
});
