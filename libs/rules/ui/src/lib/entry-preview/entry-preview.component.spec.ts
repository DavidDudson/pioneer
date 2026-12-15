import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EffectChange, EffectStatusKind } from '@pioneer/rules/engine';
import { FastHealingType, SizeSteps } from '@pioneer/rules/rule-elements';
import { DamageType, HitPoints, Size, Trait } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { provideRichTextTesting } from '../testing/provide-rich-text-testing';
import { provideEntryPreviews } from './entry-preview';
import type { EntryPreview, EntryPreviews } from './entry-preview';
import { EntryPreviewView } from './entry-preview.component';
import {
  CLUMSY_PREVIEW,
  DARKVISION,
  FIREBALL,
  FIREBALL_PREVIEW,
  modifierPreviewEffect,
  notSummarisedPreviewEffect,
  resistancePreviewEffect,
  sensePreviewEffect,
  vitalPreviewEffect,
} from './entry-preview.fixtures';

function render(preview: EntryPreview, previews?: EntryPreviews): HTMLElement {
  TestBed.configureTestingModule({
    providers: [
      provideRichTextTesting(),
      provideRouter([]),
      ...(previews === undefined ? [] : [provideEntryPreviews(previews)]),
    ],
  });
  const fixture: ComponentFixture<EntryPreviewView> = TestBed.createComponent(EntryPreviewView);
  fixture.componentRef.setInput('preview', preview);
  fixture.detectChanges();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

describe(EntryPreviewView, () => {
  it('shows the value beside the name and the statistics the entry changes with it applied', () => {
    const text = render(CLUMSY_PREVIEW).textContent;
    expect(text).toMatch(/Clumsy\s*2/u);
    expect(text).toContain('Changes for this character');
    expect(text).toContain('Armor Class -2 status');
    expect(text).toContain('Reflex -2 status');
  });

  it('says so when the entry changes no statistic', () => {
    expect(render({ ...CLUMSY_PREVIEW, effects: [] }).textContent).toContain('Changes no statistic.');
  });

  it('words a bonus', () => {
    const effects = [modifierPreviewEffect(FIREBALL, { statistic: 'Perception', selector: 'perception', value: 1 })];
    expect(render({ ...FIREBALL_PREVIEW, effects }).textContent).toContain('Perception +1 status');
  });

  it('names the entries whose adjustments changed a bonus', () => {
    const effect = modifierPreviewEffect(FIREBALL, { statistic: 'Perception', selector: 'perception', value: 1 });
    const effects = [{ ...effect, adjusters: ['Golem Form', 'Mage Armor'] }];

    expect(render({ ...FIREBALL_PREVIEW, effects }).textContent).toContain(
      'Perception +1 status, adjusted by Golem Form and Mage Armor',
    );
  });

  it('links the statistic name to its breakdown when the page has one', () => {
    const effects = [modifierPreviewEffect(FIREBALL, { statistic: 'Perception', selector: 'perception', value: 1 })];

    const previews: EntryPreviews = {
      preview: () => undefined,
      statistic: (selector) => ({ to: ['/sheet'], queryParams: { breakdown: selector } }),
    };

    const root = render({ ...FIREBALL_PREVIEW, effects }, previews);
    const link = root.querySelector('a');
    expect(link?.textContent).toBe('Perception');
    expect(link?.getAttribute('href')).toBe('/sheet?breakdown=perception');
    expect(root.textContent).toContain('Perception +1 status');
  });

  it('leaves the statistic name plain when the page has no breakdown', () => {
    const effects = [modifierPreviewEffect(FIREBALL, { statistic: 'Perception', selector: 'perception', value: 1 })];
    expect(render({ ...FIREBALL_PREVIEW, effects }).querySelector('a')).toBeNull();
  });

  it('words a conditional line with what keeps it from counting', () => {
    const effects = [
      modifierPreviewEffect(FIREBALL, {
        statistic: 'Perception',
        selector: 'perception',
        value: 2,
        status: { kind: EffectStatusKind.Conditional, summary: undefined },
      }),
    ];

    expect(render({ ...FIREBALL_PREVIEW, effects }).textContent).toContain('Perception +2 status (Conditional)');
  });

  it('says when a rule element is not summarised yet', () => {
    const effects = [notSummarisedPreviewEffect(FIREBALL)];
    expect(render({ ...FIREBALL_PREVIEW, effects }).textContent).toContain('does not show yet');
  });

  it('names a sense with its acuity and range', () => {
    const effects = [sensePreviewEffect(FIREBALL, { name: 'Darkvision', range: 60 })];
    expect(render({ ...FIREBALL_PREVIEW, effects }).textContent).toContain('Gains Darkvision (precise, 60');
  });

  it('shows a sense by its id when no name was found, and leaves out a range it lacks', () => {
    const effects = [sensePreviewEffect(FIREBALL, {})];
    const text = render({ ...FIREBALL_PREVIEW, effects }).textContent;
    expect(text).toContain(`Gains ${DARKVISION} (precise)`);
  });

  it('names the exceptions of a resistance, else shows their slugs', () => {
    const named = resistancePreviewEffect(FIREBALL, { exceptions: ['cold-iron'], names: ['Cold Iron'] });
    expect(render({ ...FIREBALL_PREVIEW, effects: [named] }).textContent).toContain('except Cold Iron');
  });

  it('words temporary Hit Points, and fast healing with what switches it off', () => {
    const effects = [
      vitalPreviewEffect(FIREBALL, (base) => ({ ...base, change: EffectChange.TempHp, amount: HitPoints.parse(10) })),
      vitalPreviewEffect(FIREBALL, (base) => ({
        ...base,
        change: EffectChange.Recovery,
        type: FastHealingType.Regeneration,
        amount: HitPoints.parse(15),
        deactivatedBy: [DamageType.Fire],
      })),
    ];

    const text = render({ ...FIREBALL_PREVIEW, effects }).textContent;
    expect(text).toContain('Temporary Hit Points 10');
    expect(text).toContain('Regeneration 15 (switched off by fire)');
  });

  it('leaves out an amount a formula gave no value', () => {
    const effects = [
      vitalPreviewEffect(FIREBALL, (base) => ({
        ...base,
        change: EffectChange.Recovery,
        type: FastHealingType.FastHealing,
        amount: undefined,
        deactivatedBy: [],
      })),
    ];

    expect(render({ ...FIREBALL_PREVIEW, effects }).textContent).toContain('Fast healing');
  });

  it('words a size by name and by steps', () => {
    const effects = [
      vitalPreviewEffect(FIREBALL, (base) => ({ ...base, change: EffectChange.Size, to: Size.Large })),
      vitalPreviewEffect(FIREBALL, (base) => ({
        ...base,
        change: EffectChange.Size,
        to: SizeSteps.parse(2),
        maximumSize: Size.Huge,
      })),
      vitalPreviewEffect(FIREBALL, (base) => ({ ...base, change: EffectChange.Size, to: SizeSteps.parse(-1) })),
    ];

    const text = render({ ...FIREBALL_PREVIEW, effects }).textContent;
    expect(text).toContain('Becomes Large');
    expect(text).toContain('Two sizes larger, up to Huge');
    expect(text).toContain('One size smaller');
  });

  it('words a battle form, with the size it gives', () => {
    const effects = [
      vitalPreviewEffect(FIREBALL, (base) => ({ ...base, change: EffectChange.BattleForm, size: Size.Large })),
    ];

    expect(render({ ...FIREBALL_PREVIEW, effects }).textContent).toContain('Takes a battle form (Large)');
  });

  it('words the traits an entry gives and takes, by the names the caller found', () => {
    const effects = [
      vitalPreviewEffect(
        FIREBALL,
        (base) => ({
          ...base,
          change: EffectChange.ActorTraits,
          added: [Trait.parse('holy')],
          removed: [Trait.parse('unholy')],
        }),
        { added: ['Holy'], removed: ['Unholy'] },
      ),
    ];

    expect(render({ ...FIREBALL_PREVIEW, effects }).textContent).toContain('Gains traits: Holy; loses traits: Unholy');
  });

  it('words traits that are only given, and traits that are only taken', () => {
    const effects = [
      vitalPreviewEffect(
        FIREBALL,
        (base) => ({ ...base, change: EffectChange.ActorTraits, added: [Trait.parse('holy')], removed: [] }),
        { added: ['Holy'], removed: [] },
      ),
      vitalPreviewEffect(
        FIREBALL,
        (base) => ({ ...base, change: EffectChange.ActorTraits, added: [], removed: [Trait.parse('unholy')] }),
        { added: [], removed: ['Unholy'] },
      ),
    ];

    const text = render({ ...FIREBALL_PREVIEW, effects }).textContent;
    expect(text).toContain('Gains traits: Holy');
    expect(text).toContain('Loses traits: Unholy');
  });

  it('marks a vital line that does not count', () => {
    const effects = [
      vitalPreviewEffect(FIREBALL, (base) => ({
        ...base,
        change: EffectChange.TempHp,
        amount: HitPoints.parse(5),
        status: { kind: EffectStatusKind.Inactive },
      })),
    ];

    expect(render({ ...FIREBALL_PREVIEW, effects }).textContent).toContain('Temporary Hit Points 5 (Inactive)');
  });

  it('shows no effects for an entry the character does not have', () => {
    const text = render(FIREBALL_PREVIEW).textContent;
    expect(text).not.toContain('Changes for this character');
    expect(text).not.toContain('Changes no statistic.');
  });
});
