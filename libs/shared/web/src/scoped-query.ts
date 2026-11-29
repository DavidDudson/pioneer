import { inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { injectQuery, keepPreviousData, QueryClient } from '@tanstack/angular-query-experimental';
import type { CreateQueryOptions, CreateQueryResult, QueryKey } from '@tanstack/angular-query-experimental';

/** What a store says about the one record its query belongs to. */
export interface ScopedQueryOptions<Id, Data> {
  /** The open record's id, `undefined` while none is open. */
  readonly id: Signal<Id | undefined>;
  /** The cache key of the record's data. */
  readonly key: (id: Id | undefined) => QueryKey;
  /** Reads the record's data from the server. */
  readonly fetch: (id: Id) => Promise<Data>;
  /** The error message when a call needs the open record and none is open. */
  readonly missingMessage: string;
  /** A further gate on top of a record being open, read as the query's `enabled`. */
  readonly enabled?: (() => boolean) | undefined;
  /**
   * The start of every key of the one record's data, for a key that narrows it further (filters). When the key changes
   * within the same record, the data already shown stays until the narrower data arrives, so the page does not blink to
   * its loading state. Another record never shows the last one's data.
   */
  readonly narrows?: ((id: Id | undefined) => QueryKey) | undefined;
}

/** A query of the open record's data, with the cache moves its store's mutations make. */
export interface ScopedQuery<Id, Data> {
  readonly query: CreateQueryResult<Data>;
  /** The open record's id; throws when none is open, so a mutation never runs against nothing. */
  readonly openId: () => Id;
  /** Puts a mutation's answer in the cache, once any read still in flight is cancelled. */
  readonly replace: (id: Id, data: Data | ((shown: Data | undefined) => Data)) => Promise<void>;
  /** Marks the record's data stale; `refetch: false` leaves what is shown until the next load. */
  readonly invalidate: (id: Id, invalidation?: { readonly refetch: boolean }) => Promise<void>;
}

/** A TanStack query of one open record's data, keyed on its id and held off until one is open. */
export function injectScopedQuery<Id, Data>(options: ScopedQueryOptions<Id, Data>): ScopedQuery<Id, Data> {
  const client = inject(QueryClient);

  const requireId = (id: Id | undefined): Id => {
    if (id === undefined) {
      throw new Error(options.missingMessage);
    }

    return id;
  };

  // The record a read of the last key was for, so a key that only narrows it keeps what is shown.
  let shownRoot: string | undefined = undefined;

  const query = injectQuery((): CreateQueryOptions<Data> => {
    const id = options.id();
    const root = JSON.stringify(options.narrows?.(id));
    const sameRecord = options.narrows !== undefined && root === shownRoot;
    shownRoot = root;

    const read: CreateQueryOptions<Data> = {
      queryKey: options.key(id),
      queryFn: async (): Promise<Data> => options.fetch(requireId(id)),
      enabled: id !== undefined && (options.enabled?.() ?? true),
    };

    if (sameRecord) {
      read.placeholderData = keepPreviousData;
    }

    return read;
  });

  return {
    query,
    openId: (): Id => requireId(options.id()),
    replace: async (id: Id, data: Data | ((shown: Data | undefined) => Data)): Promise<void> => {
      await client.cancelQueries({ queryKey: options.key(id) });
      client.setQueryData(options.key(id), data);
    },
    invalidate: async (id: Id, invalidation?: { readonly refetch: boolean }): Promise<void> => {
      await client.invalidateQueries({
        queryKey: options.key(id),
        refetchType: invalidation?.refetch === false ? 'none' : 'active',
      });
    },
  };
}
