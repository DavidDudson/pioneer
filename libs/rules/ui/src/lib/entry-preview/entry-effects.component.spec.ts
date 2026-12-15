import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EffectStatusKind } from '@pioneer/rules/engine';
import { RuleNumber } from '@pioneer/rules/rule-elements';
import { Slug, Trait } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { provideRichTextTesting } from '../testing/provide-rich-text-testing';
import { EntryEffectsView } from './entry-effects.component';
import type { PreviewEffect } from './entry-preview';
import { adjustStrikePreviewEffect, strikePreviewEffect } from './entry-preview-strike.fixtures';
import { FIREBALL } from './entry-preview.fixtures';

function render(effects: ReadonlyArray<PreviewEffect>): string {
  TestBed.configureTestingModule({ providers: [provideRichTextTesting(), provideRouter([])] });
  const fixture: ComponentFixture<EntryEffectsView> = TestBed.createComponent(EntryEffectsView);
  fixture.componentRef.setInput('effects', effects);
  fixture.detectChanges();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return (fixture.nativeElement as HTMLElement).textContent;
}

describe(EntryEffectsView, () => {
  it('words a granted Strike with its damage and traits', () => {
    expect(render([strikePreviewEffect(FIREBALL)])).toContain('Gains a jaws Strike: 1d8 piercing (Finesse)');
  });

  it('marks a granted Strike that depends on the situation', () => {
    const text = render([strikePreviewEffect(FIREBALL, { kind: EffectStatusKind.Conditional, summary: undefined })]);

    expect(text).toContain('Gains a jaws Strike: 1d8 piercing (Finesse) (');
  });

  it('words a trait added to Strikes, and one removed from some', () => {
    const add = adjustStrikePreviewEffect(FIREBALL, {
      property: 'traits',
      mode: 'add',
      value: Trait.parse('holy'),
      reach: 'all',
      traits: ['Holy'],
    });

    const remove = adjustStrikePreviewEffect(FIREBALL, {
      property: 'traits',
      mode: 'remove',
      value: Trait.parse('versatile-p'),
      reach: 'some',
      traits: ['Versatile P'],
    });

    const text = render([add, remove]);

    expect(text).toContain('Your Strikes gain the Holy trait');
    expect(text).toContain('Some of your Strikes lose the Versatile P trait');
  });

  it('words a material and a property rune', () => {
    const material = adjustStrikePreviewEffect(FIREBALL, {
      property: 'materials',
      mode: 'add',
      value: Slug.parse('cold-iron'),
      reach: 'etched',
    });

    const rune = adjustStrikePreviewEffect(FIREBALL, {
      property: 'property-runes',
      mode: 'add',
      value: Slug.parse('ghost-touch'),
      reach: 'all',
    });

    const text = render([material, rune]);

    expect(text).toContain('Strikes of this weapon count as cold iron');
    expect(text).toContain('Your Strikes count as having the ghost touch rune');
  });

  it('words a material and a property rune removed', () => {
    const material = adjustStrikePreviewEffect(FIREBALL, {
      property: 'materials',
      mode: 'remove',
      value: Slug.parse('silver'),
      reach: 'all',
    });

    const rune = adjustStrikePreviewEffect(FIREBALL, {
      property: 'property-runes',
      mode: 'remove',
      value: Slug.parse('keen'),
      reach: 'all',
    });

    const text = render([material, rune]);

    expect(text).toContain('Your Strikes no longer count as silver');
    expect(text).toContain('Your Strikes no longer count as having the keen rune');
  });

  it('words a change to reach and to range increment', () => {
    const reach = adjustStrikePreviewEffect(FIREBALL, {
      property: 'reach',
      mode: 'add',
      value: RuleNumber.parse(5),
      reach: 'all',
    });

    const range = adjustStrikePreviewEffect(FIREBALL, {
      property: 'range-increment',
      mode: 'multiply',
      value: RuleNumber.parse(2),
      reach: 'all',
    });

    const text = render([reach, range]);

    expect(text).toContain('Your Strikes have their reach increased by 5');
    expect(text).toContain('Your Strikes have their range increment multiplied by 2');
  });
});
