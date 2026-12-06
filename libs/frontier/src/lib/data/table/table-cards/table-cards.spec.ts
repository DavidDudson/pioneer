import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { ComponentInputs } from '../../../testing/component-inputs';
import { provideFrontierI18nTesting } from '../../../testing/provide-frontier-i18n-testing';
import { tableColumns } from '../table-features';
import type { TableColumn } from '../table-features';
import { Table } from '../table.component';
import { isCardWidth, toRowCard } from './table-card';

interface Wide {
  readonly id: string;
  readonly name: string;
  readonly ancestry: string;
  readonly className: string;
  readonly level: number;
  readonly deity: string;
}

const ROWS: ReadonlyArray<Wide> = [
  { id: 'valeros', name: 'Valeros', ancestry: 'Human', className: 'Fighter', level: 3, deity: 'Iomedae' },
  { id: 'kyra', name: 'Kyra', ancestry: 'Human', className: 'Cleric', level: 2, deity: 'Sarenrae' },
];

const wide = tableColumns<Wide>();

const COLUMNS: ReadonlyArray<TableColumn<Wide>> = wide.columns([
  wide.accessor('name', { header: 'Name' }),
  wide.accessor('ancestry', { header: 'Ancestry', meta: { hideable: true } }),
  wide.accessor('className', { header: 'Class', meta: { hideable: true } }),
  wide.accessor('level', { header: 'Level', meta: { hideable: true } }),
  wide.accessor('deity', { header: 'Deity', meta: { hideable: true } }),
]);

/** Stands in for the browser's observer so a spec chooses the width: it reports on observe() and when `fire` is called. */
class FakeResizeObserver {
  /** Every observer made, since other parts of a table (the truncation tooltip) watch their own sizes. */
  public static readonly all: Array<FakeResizeObserver> = [];

  // A browser global: the call itself is the behaviour, nothing to read back.
  public readonly unobserve = vi.fn<() => void>();
  public readonly disconnect = vi.fn<() => void>();
  readonly #notify: () => void;

  public constructor(notify: () => void) {
    this.#notify = notify;
    FakeResizeObserver.all.push(this);
  }

  public observe(): void {
    this.#notify();
  }

  public fire(): void {
    this.#notify();
  }
}

const REM = 16;
const PHONE = 20 * REM;
const WIDE_ENOUGH = 40 * REM;

/** Renders the table in a host `width` px wide, or one nobody can measure when `width` is `undefined`. */
interface Rendered {
  readonly fixture: ComponentFixture<Table<Wide>>;
  readonly host: HTMLElement;
}

async function renderFixture(width: number | undefined, inputs: ComponentInputs<Table<Wide>> = {}): Promise<Rendered> {
  vi.stubGlobal('ResizeObserver', width === undefined ? undefined : FakeResizeObserver);
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
  const fixture = TestBed.createComponent(Table<Wide>);
  fixture.componentRef.setInput('data', ROWS);
  fixture.componentRef.setInput('columns', COLUMNS);
  fixture.componentRef.setInput('caption', 'Party');

  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const host = fixture.nativeElement as HTMLElement;
  Object.defineProperty(host, 'clientWidth', { configurable: true, value: width });
  await fixture.whenStable();

  return { fixture, host };
}

async function render(width: number | undefined, visibleColumns?: ReadonlyArray<string>): Promise<HTMLElement> {
  const { host } = await renderFixture(width, { visibleColumns });

  return host;
}

function firstCard(host: HTMLElement): Element {
  const [card] = host.querySelectorAll('fr-list-item');

  if (card === undefined) {
    throw new Error('Expected a card');
  }

  return card;
}

function disclosureOf(card: Element): Element {
  const disclosure = card.querySelector('fr-disclosure');

  if (disclosure === null) {
    throw new Error('Expected a disclosure');
  }

  return disclosure;
}

/** The list of terms that sit before the disclosure. */
/** The title cell: the first block of the card's surface. */
function titleOf(card: Element): string {
  return card.querySelector('fr-surface > div')?.textContent.trim() ?? '';
}

function termsOf(card: Element): Element {
  const list = card.querySelector('fr-description-list');

  if (list === null) {
    throw new Error('Expected terms');
  }

  return list;
}

/** Each term's heading and the value beside it, as the card shows them. */
function pairs(scope: Element): Array<[string, string]> {
  return [...scope.querySelectorAll('fr-description-item')].map((item) => [
    item.querySelector('[role="term"]')?.textContent.trim() ?? '',
    item.querySelector('[role="definition"]')?.textContent.trim() ?? '',
  ]);
}

function terms(scope: Element): Array<string> {
  return [...scope.querySelectorAll('[role="term"]')].map((term) => term.textContent.trim());
}

describe('table card mode', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stays a grid where the width cannot be measured', async () => {
    const host = await render(undefined);
    expect(host.querySelector('table')).not.toBeNull();
    expect(host.querySelector('fr-table-cards')).toBeNull();
  });

  it('stays a grid from the md container size', async () => {
    const host = await render(WIDE_ENOUGH);
    expect(host.querySelector('table')).not.toBeNull();
    expect(host.querySelector('fr-table-cards')).toBeNull();
  });

  it('lays the rows out as cards below md, one per row, with no table', async () => {
    const host = await render(PHONE);
    expect(host.querySelector('table')).toBeNull();
    expect(host.querySelectorAll('fr-list-item')).toHaveLength(ROWS.length);
    expect(host.querySelector('fr-table-cards')?.getAttribute('aria-label')).toBe('Party');
  });

  it('makes the first visible column the title and the next three terms', async () => {
    const card = firstCard(await render(PHONE));
    expect(titleOf(card)).toBe('Valeros');
    expect(pairs(termsOf(card))).toStrictEqual([
      ['Ancestry', 'Human'],
      ['Class', 'Fighter'],
      ['Level', '3'],
    ]);
  });

  it('puts the columns after the third term in a disclosure', async () => {
    const card = firstCard(await render(PHONE));
    expect(terms(disclosureOf(card))).toStrictEqual(['Deity']);
  });

  it('follows the visible list: a hidden column is not a term', async () => {
    const card = firstCard(await render(PHONE, ['level', 'name']));
    expect(titleOf(card)).toBe('3');
    expect(pairs(termsOf(card))).toStrictEqual([['Name', 'Valeros']]);
    expect(card.querySelector('fr-disclosure')).toBeNull();
  });
});

describe('table card mode states', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    FakeResizeObserver.all.length = 0;
  });

  it('switches between cards and the grid as the width changes', async () => {
    const { fixture, host } = await renderFixture(PHONE);
    Object.defineProperty(host, 'clientWidth', { configurable: true, value: WIDE_ENOUGH });

    for (const observer of FakeResizeObserver.all) {
      observer.fire();
    }

    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.querySelector('table')).not.toBeNull();
    expect(host.querySelector('fr-table-cards')).toBeNull();
  });

  it('stops observing when the table is destroyed', async () => {
    const { fixture } = await renderFixture(PHONE);
    fixture.destroy();
    expect(FakeResizeObserver.all.every((observer) => observer.disconnect.mock.calls.length > 0)).toBe(true);
  });

  it('shows skeleton cards, marked busy, while the first rows load', async () => {
    const { host } = await renderFixture(PHONE, { data: [], loading: true });
    expect(host.querySelector('fr-table-cards')?.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelectorAll('fr-list-item fr-skeleton').length).toBeGreaterThan(0);
  });

  it('offers Clear filters on an empty, filtered table, and reports it', async () => {
    const { fixture, host } = await renderFixture(PHONE, { data: [], filtered: true });
    const emitted: Array<unknown> = [];
    fixture.componentInstance.cleared.subscribe((event) => {
      emitted.push(event);
    });
    host.querySelector<HTMLButtonElement>('fr-table-cards button')?.click();
    expect(emitted).toHaveLength(1);
  });

  it('offers Retry when the rows could not load, and reports it', async () => {
    const { fixture, host } = await renderFixture(PHONE, { data: [], failed: true });
    const emitted: Array<unknown> = [];
    fixture.componentInstance.retried.subscribe((event) => {
      emitted.push(event);
    });
    host.querySelector<HTMLButtonElement>('fr-table-cards button')?.click();
    expect(emitted).toHaveLength(1);
  });
});

describe(toRowCard, () => {
  it('has no title and no terms for a row with no visible cells', () => {
    expect(toRowCard('row', [])).toStrictEqual({ id: 'row', title: undefined, terms: [], more: [] });
  });
});

describe(isCardWidth, () => {
  it('is a card below 40rem and a grid from it', () => {
    expect([isCardWidth(639, REM), isCardWidth(640, REM)]).toStrictEqual([true, false]);
  });

  it('reads rem in the root font size', () => {
    expect(isCardWidth(700, 20)).toBe(true);
  });

  it('is a grid until measured, and reads an unreadable root font as 16px', () => {
    expect([isCardWidth(undefined, REM), isCardWidth(600, Number.NaN)]).toStrictEqual([false, true]);
  });
});
