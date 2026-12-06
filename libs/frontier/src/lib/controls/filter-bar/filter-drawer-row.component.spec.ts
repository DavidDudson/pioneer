import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { FilterKind, FilterOperator } from './filter-bar.types';
import type { FilterCondition, FilterField } from './filter-bar.types';
import { FilterDrawerRow } from './filter-drawer-row.component';

const RARITY: FilterField = {
  id: 'rarity',
  label: 'Rarity',
  kind: FilterKind.Set,
  options: [
    { value: 'common', label: 'Common' },
    { value: 'rare', label: 'Rare' },
    { value: 'unique', label: 'Unique' },
  ],
};

const RARE: FilterCondition = { field: 'rarity', operator: FilterOperator.Is, values: ['rare'] };

function render(condition: FilterCondition = RARE): ComponentFixture<FilterDrawerRow> {
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
  const fixture = TestBed.createComponent(FilterDrawerRow);
  fixture.componentRef.setInput('field', RARITY);
  fixture.componentRef.setInput('condition', condition);
  fixture.detectChanges();

  return fixture;
}

function host(fixture: ComponentFixture<FilterDrawerRow>): HTMLElement {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

function pressed(fixture: ComponentFixture<FilterDrawerRow>, name: string): void {
  [...host(fixture).querySelectorAll('button')].find((button) => button.textContent.trim() === name)?.click();
}

describe(FilterDrawerRow, () => {
  it('is a group named by its property', () => {
    expect(host(render()).getAttribute('aria-label')).toBe('Rarity');
  });

  it('offers the operators of the field kind', () => {
    const fixture = render();
    const names = [...host(fixture).querySelectorAll('fr-segmented button')].map((button) => button.textContent.trim());

    expect(names).toStrictEqual(['is', 'is not', 'is any of']);
  });

  it('fires the whole filter when the operator changes, keeping the values that still fit', () => {
    const fixture = render({ field: 'rarity', operator: FilterOperator.IsAnyOf, values: ['rare', 'common'] });
    const changes: Array<FilterCondition> = [];
    fixture.componentInstance.changed.subscribe((condition) => {
      changes.push(condition);
    });

    pressed(fixture, 'is not');

    expect(changes).toStrictEqual([{ field: 'rarity', operator: FilterOperator.IsNot, values: ['rare'] }]);
  });

  it('fires the whole filter when a value is picked', () => {
    const fixture = render();
    const changes: Array<FilterCondition> = [];
    fixture.componentInstance.changed.subscribe((condition) => {
      changes.push(condition);
    });

    pressed(fixture, 'Unique');

    expect(changes).toStrictEqual([{ field: 'rarity', operator: FilterOperator.Is, values: ['unique'] }]);
  });

  it('fires removed from its remove button', () => {
    const fixture = render();
    let removals = 0;
    fixture.componentInstance.removed.subscribe(() => {
      removals += 1;
    });

    pressed(fixture, 'Remove');

    expect(removals).toBe(1);
  });
});
