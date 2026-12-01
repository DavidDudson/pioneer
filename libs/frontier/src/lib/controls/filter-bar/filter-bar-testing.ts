import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { FilterBar } from './filter-bar.component';
import { FilterKind, FilterOperator } from './filter-bar.types';
import type { FilterCondition, FilterField } from './filter-bar.types';

export const RARITY: FilterField = {
  id: 'rarity',
  label: 'Rarity',
  kind: FilterKind.Set,
  options: [
    { value: 'common', label: 'Common', count: 12 },
    { value: 'rare', label: 'Rare', count: 3 },
    { value: 'unique', label: 'Unique' },
  ],
};

const TRAITS: FilterField = {
  id: 'trait',
  label: 'Trait',
  kind: FilterKind.Set,
  options: ['Acid', 'Air', 'Cold', 'Earth', 'Fire', 'Mental', 'Poison', 'Sonic', 'Water'].map((label) => ({
    value: label.toLowerCase(),
    label,
    count: label.length,
  })),
};

const FIELDS: ReadonlyArray<FilterField> = [
  RARITY,
  TRAITS,
  { id: 'name', label: 'Name', kind: FilterKind.Text, group: 'Details' },
  { id: 'released', label: 'Released', kind: FilterKind.Date, group: 'Details' },
  { id: 'level', label: 'Level', kind: FilterKind.Range, group: 'Details' },
  {
    id: 'holder',
    label: 'Holder',
    kind: FilterKind.EntityRef,
    group: 'Details',
    options: [
      { value: 'kyra', label: 'Kyra' },
      { value: 'mordred', label: 'Mordred' },
    ],
  },
  {
    id: 'consumable',
    label: 'Consumable',
    kind: FilterKind.Flag,
    group: 'Details',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ],
  },
];

export const RARE: FilterCondition = { field: 'rarity', operator: FilterOperator.Is, values: ['rare'] };
export const LEVELS: FilterCondition = { field: 'level', operator: FilterOperator.Between, values: ['3', '5'] };

export interface Rendered {
  readonly fixture: ComponentFixture<FilterBar>;
  readonly host: HTMLElement;
  /** The value, as the last change left it. */
  readonly value: () => ReadonlyArray<FilterCondition>;
}

export async function render(value: ReadonlyArray<FilterCondition> = []): Promise<Rendered> {
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting(), provideRouter([])] });
  const fixture = TestBed.createComponent(FilterBar);
  fixture.componentRef.setInput('fields', FIELDS);
  fixture.componentRef.setInput('value', value);
  await fixture.whenStable();

  const host: unknown = fixture.nativeElement;

  if (!(host instanceof HTMLElement)) {
    throw new TypeError('Expected the bar to render an element');
  }

  return { fixture, host, value: () => fixture.componentInstance.value() };
}

/** What a button is called: its accessible name when it has one, else its text. */
function nameOf(candidate: HTMLButtonElement): string {
  return (candidate.getAttribute('aria-label') ?? candidate.textContent).trim();
}

/** The button of the bar, or of a menu it opened (those sit in the overlay container after the bar). */
export function button(name: string | RegExp): HTMLButtonElement {
  const buttons = [...document.body.querySelectorAll<HTMLButtonElement>('button')];

  const found = buttons.find((candidate) =>
    name instanceof RegExp ? name.test(nameOf(candidate)) : nameOf(candidate) === name,
  );

  if (found === undefined) {
    throw new Error(`Expected a button named ${String(name)}`);
  }

  return found;
}

export async function press(rendered: Rendered, name: string | RegExp): Promise<void> {
  button(name).click();
  await rendered.fixture.whenStable();
}

/** Opens *Add filter* and picks a property from its menu, which leaves a draft chip with its editor open. */
export async function add(rendered: Rendered, property: string): Promise<void> {
  await press(rendered, /^Add filter/u);
  await press(rendered, property);
}

/** Switches the operator of the chip for `property` through the menu on its operator segment. */
export async function operator(rendered: Rendered, property: string, name: string): Promise<void> {
  const suffix = `(Operator for ${property})`;

  const trigger = [...document.body.querySelectorAll<HTMLButtonElement>('button')].find((candidate) =>
    nameOf(candidate).endsWith(suffix),
  );

  if (trigger === undefined) {
    throw new Error(`Expected an operator menu for ${property}`);
  }

  trigger.click();
  await rendered.fixture.whenStable();
  await press(rendered, name);
}

export async function type(rendered: Rendered, label: string, text: string): Promise<void> {
  const input = rendered.host.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`);

  if (input === null) {
    throw new Error(`Expected a ${label} box`);
  }

  input.value = text;
  input.dispatchEvent(new Event('input'));
  await rendered.fixture.whenStable();
}

/** The phrases of the editable chips (the ones from `lg`), one per filter; the phone's read-only copies follow them. */
export function chips(host: HTMLElement): Array<string> {
  const phrases = [...host.querySelectorAll('fr-filter-chip')].map((chip) => String(chip.getAttribute('aria-label')));

  return phrases.slice(0, phrases.length / 2);
}

export function panel(host: HTMLElement): Element | null {
  return host.querySelector('[role="group"][aria-label="Filter"]');
}

/** The headings of the groups in the open property menu, and the fields' names. */
export function menuGroups(): Array<string> {
  const groups = document.querySelectorAll('.cdk-overlay-container [role="group"][aria-label]');

  return [...groups].map((group) => String(group.getAttribute('aria-label')));
}

export function menuFields(): Array<string> {
  const fields = document.querySelectorAll('.cdk-overlay-container fr-filter-menu button');

  return [...fields].map((field) => field.textContent.trim());
}

export function menuHasSearch(): boolean {
  return document.querySelector('.cdk-overlay-container input[type="search"]') !== null;
}

/** The cross of the `index`th read-only chip, the phone's copy of the filters that follows the editable ones. */
export function readonlyCross(rendered: Rendered, index: number): HTMLButtonElement {
  const chip = [...rendered.host.querySelectorAll('fr-filter-chip')].at(rendered.value().length + index);
  const cross = chip?.querySelector('button');

  if (cross === null || cross === undefined) {
    throw new Error(`Expected a read-only chip ${String(index)}`);
  }

  return cross;
}
