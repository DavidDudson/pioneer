import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { frontierMessages } from '@pioneer/frontier';
import { SessionStore } from '@pioneer/identity/data-access';
import { IdentityContract, SessionSummary } from '@pioneer/identity/domain';
import type { User } from '@pioneer/identity/domain';
import type { Endpoint } from '@pioneer/shared/kernel';
import { ApiClient, provideI18n } from '@pioneer/shared/web';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { describe, expect, it, vi } from 'vitest';

import { identityRoutes } from '../identity.routes';

const SIGNED_IN = '2026-10-01T08:00:00.000Z';

const THIS_BROWSER = SessionSummary.parse({
  id: '0199d2a0-0000-7000-8000-000000000001',
  createdAt: SIGNED_IN,
  lastSeenAt: SIGNED_IN,
  current: true,
});

const PHONE = SessionSummary.parse({
  id: '0199d2a0-0000-7000-8000-000000000002',
  createdAt: SIGNED_IN,
  lastSeenAt: SIGNED_IN,
  current: false,
});

/** Just the parts of `SessionStore` the account page uses, keeping who is signed in. */
class FakeSession {
  public signedIn: boolean;
  public signInShown = false;

  public constructor(signedIn: boolean) {
    this.signedIn = signedIn;
  }

  public readonly user = (): User | undefined =>
    // SAFETY: the page only branches on whether session.user() is set, so a partial User stands in for a signed-in one.
    this.signedIn ? ({ displayName: 'Amiri' } as User) : undefined;

  // oxlint-disable-next-line eslint/class-methods-use-this -- `SessionStore.known` is a signal the page calls; the fake has nothing to read
  public readonly known = (): boolean => true;

  /** Which sign-out ran, in order, so a spec tells signing out here from signing out everywhere. */
  public readonly signOuts: Array<'here' | 'everywhere'> = [];

  public readonly signedOut = (): void => {
    this.signedIn = false;
    this.signOuts.push('here');
  };

  public readonly signOutEverywhere = async (): Promise<void> => {
    this.signedIn = false;
    this.signOuts.push('everywhere');
  };

  public readonly showSignIn = async (): Promise<void> => {
    this.signInShown = true;
  };
}

/** What the page hands the API client besides the endpoint. */
interface CallInput {
  readonly params?: { readonly id: string };
  readonly body?: undefined;
}

/** The account's server: it lists the sessions it holds and drops one that is revoked. */
class FakeApi {
  public sessions: Array<SessionSummary> = [THIS_BROWSER, PHONE];
  /** The endpoints asked of it. */
  public readonly asked: Array<Endpoint> = [];

  public readonly call = async (endpoint: Endpoint, input: CallInput): Promise<object> => {
    this.asked.push(endpoint);

    if (endpoint === IdentityContract.revokeSession) {
      this.sessions = this.sessions.filter(({ id }) => id !== input.params?.id);
    }

    return endpoint === IdentityContract.sessions ? this.sessions : {};
  };
}

interface Rendered {
  readonly root: HTMLElement;
  readonly session: FakeSession;
  readonly api: FakeApi;
}

async function render(signedIn: boolean): Promise<Rendered> {
  const session = new FakeSession(signedIn);
  const api = new FakeApi();

  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'account', children: identityRoutes }]),
      provideI18n({ en: async () => frontierMessages }),
      provideTanStackQuery(new QueryClient({ defaultOptions: { queries: { retry: false } } })),
      { provide: ApiClient, useValue: api },
      { provide: SessionStore, useValue: session },
    ],
  });
  const harness = await RouterTestingHarness.create('/account');
  await harness.fixture.whenStable();
  const root = harness.routeNativeElement;

  if (root === null) {
    throw new Error('Expected the account page to render');
  }

  return { root, session, api };
}

function button(root: HTMLElement, label: string): HTMLButtonElement {
  const match = [...root.querySelectorAll('button')].find((each) => each.textContent.trim() === label);

  if (match === undefined) {
    throw new Error(`No button labelled ${label}`);
  }

  return match;
}

function rows(root: HTMLElement): Array<string> {
  return [...root.querySelectorAll('pio-session-row')].map((row) => row.textContent.replaceAll(/\s+/gu, ' ').trim());
}

/** Waits until the page lists `count` browsers. */
async function listing(root: HTMLElement, count: number): Promise<void> {
  await vi.waitFor(() => {
    expect(rows(root)).toHaveLength(count);
  });
}

describe('AccountPage', () => {
  it('lists every signed-in browser, this one first and marked', async () => {
    const { root } = await render(true);
    await listing(root, 2);

    expect(rows(root)[0]).toContain('This browser');
    expect(rows(root)[0]).toContain('Sign out');
    expect(rows(root)[1]).toContain('Another browser');
    expect(rows(root)[1]).toContain('Sign it out');
  });

  it('revoking another browser removes just that row', async () => {
    const { root, api, session } = await render(true);
    await listing(root, 2);
    button(root, 'Sign it out').click();
    await listing(root, 1);

    expect(api.sessions).toStrictEqual([THIS_BROWSER]);
    expect(session.signOuts).toStrictEqual([]);
  });

  it('revoking this browser signs it out', async () => {
    const { root, session } = await render(true);
    await listing(root, 2);
    button(root, 'Sign out').click();

    await vi.waitFor(() => {
      expect(session.signOuts).toStrictEqual(['here']);
    });
  });

  it('signs out everywhere only after a second press', async () => {
    const { root, session } = await render(true);
    button(root, 'Sign out everywhere').click();
    await vi.waitFor(() => {
      expect(root.textContent).toContain('this one included?');
    });
    expect(session.signOuts).toStrictEqual([]);

    const asking = [...root.querySelectorAll('button')].find((each) => each.textContent.includes('Press again'));
    asking?.click();
    await vi.waitFor(() => {
      expect(session.signOuts).toStrictEqual(['everywhere']);
    });
  });

  it('offers sign-in when signed out, without asking for sessions', async () => {
    const { root, session, api } = await render(false);
    button(root, 'Sign in').click();

    expect(session.signInShown).toBe(true);
    expect(api.asked).toStrictEqual([]);
  });
});
