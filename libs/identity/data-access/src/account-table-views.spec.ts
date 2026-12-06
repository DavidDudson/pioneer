import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { IdentityContract, TableDensity, UserId } from '@pioneer/identity/domain';
import type { TableViewPreferences, User } from '@pioneer/identity/domain';
import { newId } from '@pioneer/shared/kernel';
import { ApiClient } from '@pioneer/shared/web';
import { describe, expect, it, vi } from 'vitest';

import { AccountTableViews } from './account-table-views';
import { SessionStore } from './session-store';

/** What the spec's `ApiClient` is called with. */
interface TableViewInput {
  readonly params: { readonly entity: string };
  readonly body?: TableViewPreferences;
}

type TableViewEndpoint = typeof IdentityContract.tableView | typeof IdentityContract.saveTableView;

/** The one thing a spec needs of a user: that there is one. */
const SIGNED_IN: Pick<User, 'id'> = { id: UserId.parse(newId()) };

const COMPACT: TableViewPreferences = { density: TableDensity.Compact };
const COMFORTABLE: TableViewPreferences = { density: TableDensity.Comfortable };

/** The account's server: it answers a read with what it stored and keeps every save, in order. */
class FakeAccount {
  /** The bodies of the saves it accepted. */
  public readonly saved: Array<TableViewPreferences | undefined> = [];
  /** The table each accepted save was for, beside `saved`. */
  public readonly savedFor: Array<string> = [];
  /** How many requests are still to fail, with the error each gets, read or save. */
  public readonly failures: Array<Error> = [];
  /** The endpoints asked of it. */
  public readonly asked: Array<TableViewEndpoint> = [];

  public stored: TableViewPreferences;

  public constructor(stored: TableViewPreferences) {
    this.stored = stored;
  }

  public readonly call = async (endpoint: TableViewEndpoint, input: TableViewInput): Promise<TableViewPreferences> => {
    this.asked.push(endpoint);
    const failure = this.failures.shift();

    if (failure !== undefined) {
      throw failure;
    }

    if (endpoint === IdentityContract.tableView) {
      return this.stored;
    }

    this.saved.push(input.body);
    this.savedFor.push(input.params.entity);

    return {};
  };
}

interface Fakes {
  readonly views: AccountTableViews;
  readonly account: FakeAccount;
  readonly reported: Array<Error>;
}

/** The views for a signed-in or signed-out user of an account that holds `stored`. */
function setup(signedIn: boolean, stored: TableViewPreferences = {}): Fakes {
  const user = signedIn ? SIGNED_IN : undefined;
  const account = new FakeAccount(stored);
  const reported: Array<Error> = [];

  TestBed.configureTestingModule({
    providers: [
      { provide: ApiClient, useValue: account },
      {
        provide: SessionStore,
        useValue: {
          whenKnown: async (): Promise<typeof user> => user,
          known: (): boolean => true,
          user: (): typeof user => user,
        },
      },
      { provide: ErrorHandler, useValue: { handleError: (error: Error): number => reported.push(error) } },
    ],
  });

  return { views: TestBed.inject(AccountTableViews), account, reported };
}

describe('account table views', () => {
  it('loads what the account stored the first time a table asks', async () => {
    const { views } = setup(true, COMPACT);
    expect(views.stored('characters')).toStrictEqual({});
    await vi.waitFor(() => {
      expect(views.stored('characters')).toStrictEqual(COMPACT);
    });
  });

  it('shows a change and saves it without a save step', async () => {
    const { views, account } = setup(true);
    await views.update('characters', () => COMPACT);
    expect(views.stored('characters')).toStrictEqual(COMPACT);
    expect(account.saved).toStrictEqual([COMPACT]);
    expect(account.savedFor).toStrictEqual(['characters']);
  });

  it('applies a change to what the account stored, not to nothing', async () => {
    const { views, account } = setup(true, COMPACT);
    await views.update('characters', (current) => ({ ...current, columns: undefined }));
    expect(account.saved).toStrictEqual([{ ...COMPACT, columns: undefined }]);
  });

  it('saves in the order the changes were made', async () => {
    const { views, account } = setup(true);
    const first = views.update('characters', () => COMPACT);
    const second = views.update('characters', () => COMFORTABLE);
    await Promise.all([first, second]);
    expect(account.saved).toStrictEqual([COMPACT, COMFORTABLE]);
  });

  it('keeps saving after one save fails, and reports the failure', async () => {
    const { views, account, reported } = setup(true);
    await views.update('characters', () => COMPACT);
    account.failures.push(new Error('offline'));
    await views.update('characters', () => COMFORTABLE);
    await views.update('characters', () => COMFORTABLE);
    expect(reported).toHaveLength(1);
    expect(account.saved).toStrictEqual([COMPACT, COMFORTABLE]);
    expect(views.stored('characters')).toStrictEqual(COMFORTABLE);
  });

  it('asks again after a failed load, and reports it', async () => {
    const { views, account, reported } = setup(true, COMPACT);
    account.failures.push(new Error('offline'));
    views.stored('characters');
    await vi.waitFor(() => {
      expect(reported).toHaveLength(1);
    });
    views.stored('characters');
    await vi.waitFor(() => {
      expect(views.stored('characters')).toStrictEqual(COMPACT);
    });
  });

  it('asks nothing of the server for a signed-out visitor, but still shows the change', async () => {
    const { views, account } = setup(false);
    await views.update('characters', () => COMPACT);
    expect(account.asked).toStrictEqual([]);
    expect(views.stored('characters')).toStrictEqual(COMPACT);
  });
});
