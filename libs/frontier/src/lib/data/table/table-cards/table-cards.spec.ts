import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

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

/** Stands in for the browser's observer, which the test DOM lacks: it reports once, when observing starts. */
class FakeResizeObserver {
  public readonly disconnect = vi.fn<() => void>();
  readonly #notify: () => void;

  public constructor(notify: () => void) {
    this.#notify = notify;
  }

  public observe(): void {
    this.#notify();
  }
}

const REM = 16;
const PHONE = 20 * REM;
const WIDE_ENOUGH = 40 * REM;

/** Renders the table in a host `width` px wide, or one nobody can measure when `width` is `undefined`. */
async function render(width: number | undefined, visibleColumns?: ReadonlyArray<string>): Promise<HTMLElement> {
  vi.stubGlobal('ResizeObserver', width === undefined ? undefined : FakeResizeObserver);
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
  const fixture = TestBed.createComponent(Table<Wide>);
  fixture.componentRef.setInput('data', ROWS);
  fixture.componentRef.setInput('columns', COLUMNS);
  fixture.componentRef.setInput('caption', 'Party');
  fixture.componentRef.setInput('visibleColumns', visibleColumns);
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const host = fixture.nativeElement as HTMLElement;
  Object.defineProperty(host, 'clientWidth', { configurable: true, value: width });
  await fixture.whenStable();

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
function termsOf(card: Element): Element {
  const list = card.querySelector('fr-description-list');

  if (list === null) {
    throw new Error('Expected terms');
  }

  return list;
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
    expect(card.textContent).toContain('Valeros');
    expect(terms(termsOf(card))).toStrictEqual(['Ancestry', 'Class', 'Level']);
  });

  it('puts the columns after the third term in a disclosure', async () => {
    const card = firstCard(await render(PHONE));
    expect(terms(disclosureOf(card))).toStrictEqual(['Deity']);
  });

  it('follows the visible list: a hidden column is not a term', async () => {
    const card = firstCard(await render(PHONE, ['level', 'name']));
    expect(card.textContent).toContain('3');
    expect(terms(termsOf(card))).toStrictEqual(['Name']);
    expect(card.querySelector('fr-disclosure')).toBeNull();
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
