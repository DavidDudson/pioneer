import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { TableViewKey } from './table-view-keys';
import { MemoryStore, openStored } from './table-view-state.testing';

describe('table view state with saved views', () => {
  it('lists the saved views that carry a sort as tabs with the c, s and f of their link, and presets apart', async () => {
    const state = await openStored(
      '/list',
      new MemoryStore({
        savedViews: [
          { name: 'Brief', columns: ['name'] },
          {
            name: 'Newest',
            columns: ['name', 'level'],
            sort: [{ column: 'level', descending: true }],
            facets: 'traits:fire',
          },
          { name: 'Plain', sort: [], facets: '' },
        ],
      }),
    );

    expect(state.presets().map((preset) => preset.name)).toStrictEqual(['Brief']);
    expect(state.views()).toStrictEqual([
      {
        name: 'Newest',
        columns: ['name', 'level'],
        params: {
          [TableViewKey.Sort]: '-lvl',
          [TableViewKey.Facets]: 'traits:fire',
          [TableViewKey.Columns]: 'name,lvl',
        },
      },
      { name: 'Plain', columns: undefined, params: {} },
    ]);
    expect(state.savedNames()).toStrictEqual(['Brief', 'Newest', 'Plain']);
  });

  it('knows which saved view the address shows, whatever the search words and page params', async () => {
    const store = new MemoryStore({
      savedViews: [{ name: 'Newest', sort: [{ column: 'level', descending: true }], facets: '' }],
    });

    const state = await openStored('/list?s=-lvl&q=fire&page=2', store);
    expect(state.currentView()).toBe('Newest');
  });

  it('saves what the table shows as a view, replacing one of that name, with no URL change', async () => {
    const store = new MemoryStore({ savedViews: [{ name: 'Newest', columns: ['name'] }] });
    const state = await openStored('/list?s=-lvl&c=lvl,name&q=fire', store);
    await state.saveView('Newest');

    expect(store.saved).toStrictEqual([
      {
        savedViews: [
          { name: 'Newest', columns: ['level', 'name'], sort: [{ column: 'level', descending: true }], facets: '' },
        ],
      },
    ]);
    expect(TestBed.inject(Router).url).toBe('/list?s=-lvl&c=lvl,name&q=fire');
  });

  it('stores the columns of a view whose link was followed, so the account shows them too', async () => {
    const store = new MemoryStore({
      columns: ['name', 'source'],
      savedViews: [{ name: 'Newest', columns: ['level', 'name'], sort: [] }],
    });

    const state = await openStored('/list', store);
    await state.useView('Newest');

    expect(store.saved.at(-1)?.columns).toStrictEqual(['level', 'name']);
  });

  it.each([
    ['/list?s=-lvl&c=lvl,name', 'Wide'],
    ['/list?s=-lvl', 'Plain'],
    ['/list?s=-lvl&f=traits:fire', 'Fire'],
    ['/list?s=lvl', undefined],
    ['/list', undefined],
  ])('tells the saved view of the address %s apart from the others that share its sort: %s', async (url, name) => {
    const state = await openStored(
      url,
      new MemoryStore({
        savedViews: [
          { name: 'Wide', columns: ['level', 'name'], sort: [{ column: 'level', descending: true }], facets: '' },
          { name: 'Plain', sort: [{ column: 'level', descending: true }], facets: '' },
          { name: 'Fire', sort: [{ column: 'level', descending: true }], facets: 'traits:fire' },
        ],
      }),
    );

    expect(state.currentView()).toBe(name);
  });

  it('drops the sort of a saved view on a column this schema does not know', async () => {
    const state = await openStored(
      '/list',
      new MemoryStore({
        savedViews: [
          {
            name: 'Mixed',
            sort: [
              { column: 'rarity', descending: false },
              { column: 'level', descending: true },
            ],
          },
        ],
      }),
    );

    expect(state.views()[0]?.params).toStrictEqual({ [TableViewKey.Sort]: '-lvl' });
  });

  it('clears the stored columns of the table when a view on the default columns is followed, and keeps other kinds', async () => {
    const store = new MemoryStore({
      columns: ['name', 'source', 'rarity'],
      savedViews: [{ name: 'Plain', sort: [] }],
    });

    const state = await openStored('/list', store);

    await state.useView('Plain');

    expect(store.saved.at(-1)?.columns).toStrictEqual(['rarity']);
  });

  it('ignores a saved view that is not there when its tab is followed', async () => {
    const store = new MemoryStore();
    const state = await openStored('/list', store);

    await state.useView('Gone');

    expect(store.saved).toStrictEqual([]);
  });
});
