import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CommonFacet, FacetValue, RangeBound, SelectionKind } from '@pioneer/rules/sdk';
import type { FilterState } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { SHOP_FACET_COUNTS } from '../testing/facet-bar-fixtures';
import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import { FacetBar } from './facet-bar.component';

async function render(state: FilterState = new Map()): Promise<ComponentFixture<FacetBar>> {
  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting(), provideRouter([])] });
  const fixture = TestBed.createComponent(FacetBar);
  fixture.componentRef.setInput('counts', SHOP_FACET_COUNTS);
  fixture.componentRef.setInput('state', state);
  await fixture.whenStable();

  return fixture;
}

const PICKED: FilterState = new Map([
  [CommonFacet.Level, { kind: SelectionKind.Range, min: undefined, max: RangeBound.parse(2) }],
  [CommonFacet.Rarity, { kind: SelectionKind.Values, include: [FacetValue.parse('uncommon')], exclude: [] }],
]);

function text(fixture: ComponentFixture<FacetBar>): string {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return (fixture.nativeElement as HTMLElement).textContent;
}

describe(FacetBar, () => {
  it('offers an Add filter button and no chips with nothing picked', async () => {
    const fixture = await render();
    expect(text(fixture)).toContain('Add filter');
    expect(text(fixture)).not.toContain('Uncommon');
  });

  it('shows each picked facet as a chip', async () => {
    const fixture = await render(PICKED);
    expect(text(fixture)).toContain('Rarity');
    expect(text(fixture)).toContain('Uncommon');
    expect(text(fixture)).toContain('Level');
  });
});
