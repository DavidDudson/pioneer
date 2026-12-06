import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { injectTableView } from './table-view-state';
import type { TableViewState } from './table-view-state';
import { TableViewStore } from './table-view-store';
import type { StoredTableView } from './table-view-store';
import type { TableViewSchema } from './table-view.types';

export const SCHEMA: TableViewSchema = {
  columns: [
    { id: 'name', code: 'name' },
    { id: 'level', code: 'lvl' },
    { id: 'source', code: 'src' },
  ],
};

/** A store that keeps what it is given in memory, as the account's would between visits. */
export class MemoryStore extends TableViewStore {
  public readonly saved: Array<StoredTableView> = [];
  #view: StoredTableView;

  public constructor(view: StoredTableView = {}) {
    super();
    this.#view = view;
  }

  public override stored(): StoredTableView {
    return this.#view;
  }

  public override async update(_entity: string, change: (current: StoredTableView) => StoredTableView): Promise<void> {
    this.#view = change(this.#view);
    this.saved.push(this.#view);
  }
}

/** Opens the table view at `url` with the account store `store`. */
export async function openStored(url: string, store: MemoryStore): Promise<TableViewState> {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: '**', children: [] }]), { provide: TableViewStore, useValue: store }],
  });
  await TestBed.inject(Router).navigateByUrl(url);

  return TestBed.runInInjectionContext(() => injectTableView({ schema: SCHEMA, entity: 'characters' }));
}
