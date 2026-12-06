import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { frontierMessages } from '@pioneer/frontier';
import { Picker } from '@pioneer/frontier/data';
import { AccountPreferences, SessionStore } from '@pioneer/identity/data-access';
import type { Preferences } from '@pioneer/identity/domain';
import { DistanceUnit, Locale, MonoFont } from '@pioneer/shared/kernel';
import { ApiClient, PREFERENCE_STORAGE, provideI18n } from '@pioneer/shared/web';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { identityRoutes } from '../identity.routes';

/** The signed-in user the settings page reads. */
interface SignedInUser {
  readonly displayName: string;
}

interface Rendered {
  readonly harness: RouterTestingHarness;
  readonly update: Mock<(patch: Preferences) => Promise<void>>;
}

async function render(signedIn: boolean, saves = true): Promise<Rendered> {
  const update = vi.fn<(patch: Preferences) => Promise<void>>(async () => {
    if (!saves) {
      throw new Error('unavailable');
    }
  });

  const session = {
    whenKnown: async (): Promise<SignedInUser | undefined> => (signedIn ? { displayName: 'Amiri' } : undefined),
  };

  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'account', children: identityRoutes }]),
      provideI18n({ en: async () => frontierMessages }),
      provideTanStackQuery(new QueryClient({ defaultOptions: { queries: { retry: false } } })),
      { provide: PREFERENCE_STORAGE, useValue: undefined },
      // The sign-in page asks for providers when a signed-out visitor lands there.
      { provide: ApiClient, useValue: { call: async (): Promise<object> => [] } },
      { provide: SessionStore, useValue: session },
      { provide: AccountPreferences, useValue: { update } },
    ],
  });
  const harness = await RouterTestingHarness.create('/account/settings');
  await harness.fixture.whenStable();

  return { harness, update };
}

function root(harness: RouterTestingHarness): HTMLElement {
  const element = harness.routeNativeElement;

  if (element === null) {
    throw new Error('Expected a page to render');
  }

  return element;
}

function button(element: HTMLElement, label: string): HTMLButtonElement {
  const match = [...element.querySelectorAll('button')].find((each) => each.textContent.trim() === label);

  if (match === undefined) {
    throw new Error(`No button labelled ${label}`);
  }

  return match;
}

describe('SettingsPage', () => {
  it('shows the current choices: language, rules language and distances', async () => {
    const { harness } = await render(true);
    const page = root(harness);
    await vi.waitFor(() => {
      expect(page.textContent).toContain('Rules language');
    });
    expect(page.textContent).toContain('English');
    expect(button(page, 'Feet').getAttribute('aria-checked')).toBe('true');
  });

  it('links the translator guide from the language picker', async () => {
    const { harness } = await render(true);
    const page = root(harness);
    await vi.waitFor(() => {
      expect(page.textContent).toContain('Help translate Pioneer');
    });
    const link = [...page.querySelectorAll('a')].find((each) => each.textContent.trim() === 'Help translate Pioneer');

    expect(link?.getAttribute('href')).toMatch(/docs\/translating\.md$/u);
  });

  it('offers German and French in the language picker, named in themselves', async () => {
    const { harness } = await render(true);
    const page = root(harness);
    await vi.waitFor(() => {
      expect(page.textContent).toContain('Rules language');
    });

    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const picker = harness.fixture.debugElement
      .queryAll(By.directive(Picker))
      .find(
        (node) => (node.nativeElement as HTMLElement).closest('fr-field')?.textContent.includes('Language') === true,
      );

    // SAFETY: the node was matched by directive Picker above and the page configures it with locale rows of this shape.
    const instance = picker?.componentInstance as Picker<string, { nativeName: string }> | undefined;
    expect(instance?.rows().map((row) => row.nativeName)).toStrictEqual(['English', 'Deutsch', 'français']);
  });

  it('saves a new distance unit to the account', async () => {
    const { harness, update } = await render(true);
    const page = root(harness);
    await vi.waitFor(() => {
      expect(page.textContent).toContain('Distances');
    });
    button(page, 'Metres').click();
    await vi.waitFor(() => {
      expect(update).toHaveBeenCalledWith({ distanceUnit: DistanceUnit.Metres });
    });
  });

  it('saves a new code font to the account', async () => {
    const { harness, update } = await render(true);
    const page = root(harness);
    await vi.waitFor(() => {
      expect(page.textContent).toContain('Code font');
    });
    button(page, 'Courier Prime').click();
    await vi.waitFor(() => {
      expect(update).toHaveBeenCalledWith({ monoFont: MonoFont.Typewriter });
    });
  });

  it('lists every text font in the picker', async () => {
    const { harness } = await render(true);
    const page = root(harness);
    await vi.waitFor(() => {
      expect(page.textContent).toContain('Text font');
    });

    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const picker = harness.fixture.debugElement
      .queryAll(By.directive(Picker))
      .find(
        (node) => (node.nativeElement as HTMLElement).closest('fr-field')?.textContent.includes('Text font') === true,
      );

    // SAFETY: the node was matched by directive Picker above and the page configures it with font rows of this shape.
    const instance = picker?.componentInstance as Picker<string, { name: string }> | undefined;
    expect(instance?.rows().map((row) => row.name)).toStrictEqual([
      'Crimson Pro (default)',
      'Atkinson Hyperlegible',
      'Lexend',
      'OpenDyslexic',
      "Your device's font",
    ]);
  });

  it('says so inline when the account cannot save', async () => {
    const { harness } = await render(true, false);
    const page = root(harness);
    await vi.waitFor(() => {
      expect(page.textContent).toContain('Distances');
    });
    button(page, 'Metres').click();
    await vi.waitFor(() => {
      expect(page.querySelector('fr-segmented')?.closest('fr-field')?.textContent).toContain(
        'Could not save that to your account.',
      );
    });
    expect(
      [...page.querySelectorAll('fr-picker')].map((picker) => picker.closest('fr-field')?.textContent),
    ).not.toContain(expect.stringContaining('Could not save'));
  });

  it('saves the UI language and the rules language as their own preferences', async () => {
    const { harness, update } = await render(true);
    await vi.waitFor(() => {
      expect(root(harness).textContent).toContain('Rules language');
    });

    const [ui, content] = harness.fixture.debugElement.queryAll(By.directive(Picker));

    // English is the only locale, so no pick in the DOM changes the value; fire each field's output instead.
    ui?.triggerEventHandler('valueChange', Locale.English);
    content?.triggerEventHandler('valueChange', Locale.English);

    await vi.waitFor(() => {
      expect(update.mock.calls).toStrictEqual([[{ uiLocale: Locale.English }], [{ contentLocale: Locale.English }]]);
    });
  });

  it('sends signed-out visitors to sign in instead', async () => {
    const { harness } = await render(false);
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/account/sign-in?returnTo=%2Faccount%2Fsettings');
  });
});
