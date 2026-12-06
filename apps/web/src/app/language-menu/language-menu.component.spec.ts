import { ApplicationInitStatus, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { SessionStore } from '@pioneer/identity/data-access';
import type { IdentityContract } from '@pioneer/identity/domain';
import { ApiClient, LocalePreferences, provideI18n } from '@pioneer/shared/web';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { appMessages } from '../messages';
import { LanguageMenu } from './language-menu.component';

type Contract = typeof IdentityContract.updatePreferences;

interface SignedInUser {
  readonly displayName: string;
}

interface Saved {
  readonly uiLocale?: string;
}

interface SavedRequest {
  readonly body: Saved;
}

interface Rendered {
  readonly fixture: ComponentFixture<LanguageMenu>;
  /** The account's API: what the real `AccountPreferences` asks it to save. */
  readonly call: Mock<(contract: Contract, request: SavedRequest) => Promise<Saved>>;
}

async function render(signedIn: boolean): Promise<Rendered> {
  const call = vi.fn<(contract: Contract, request: SavedRequest) => Promise<Saved>>(
    async (_contract, request) => request.body,
  );

  const user = signedIn ? { displayName: 'Amiri' } : undefined;
  TestBed.configureTestingModule({
    providers: [
      provideI18n(appMessages),
      { provide: ApiClient, useValue: { call } },
      {
        provide: SessionStore,
        useValue: {
          known: (): boolean => true,
          user: (): SignedInUser | undefined => user,
          whenKnown: async (): Promise<SignedInUser | undefined> => user,
        },
      },
    ],
  });
  await TestBed.inject(ApplicationInitStatus).donePromise;
  const fixture = TestBed.createComponent(LanguageMenu);
  await fixture.whenStable();
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[aria-label]')?.click();
  await vi.waitFor(() => {
    expect(document.querySelector('fr-button[lang]')).not.toBeNull();
  });

  return { fixture, call };
}

function option(name: string): HTMLButtonElement {
  const match = [...document.querySelectorAll<HTMLButtonElement>('fr-button[lang] button')].find(
    (each) => each.textContent.trim() === name,
  );

  if (match === undefined) {
    throw new Error(`No option named ${name}`);
  }

  return match;
}

describe(LanguageMenu, () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('names each language in itself and marks it with its own language', async () => {
    await render(false);

    expect(
      [...document.querySelectorAll('fr-button[lang]')].map((each) => [
        each.getAttribute('lang'),
        each.textContent.trim(),
      ]),
    ).toStrictEqual([
      ['en', 'English'],
      ['de', 'Deutsch'],
      ['fr', 'français'],
    ]);
    expect(option('English').getAttribute('aria-pressed')).toBe('true');
  });

  it('switches a visitor to German at once and keeps the choice in this browser', async () => {
    const { fixture, call } = await render(false);

    option('Deutsch').click();
    await vi.waitFor(() => {
      expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('de');
    });
    await fixture.whenStable();

    // The menu's own label is announced in the new language.
    expect(document.querySelector('button[aria-label$="(Sprache)"]')).not.toBeNull();
    expect(localStorage.getItem('pioneer.locale.visitor')).toBe('"de"');
    expect(TestBed.inject(LocalePreferences).content()).toBe('de');
    expect(call).not.toHaveBeenCalled();
  });

  it("saves a signed-in user's choice to their account instead of this browser", async () => {
    const { call } = await render(true);

    option('français').click();
    await vi.waitFor(() => {
      expect(call).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ body: { uiLocale: 'fr' } }));
    });
    expect(localStorage.getItem('pioneer.locale.visitor')).toBeNull();
  });
});
