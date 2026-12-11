import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { BadgeTone } from '@pioneer/frontier';
import type { ComponentInputs } from '@pioneer/frontier';
import { traitId } from '@pioneer/rules/sdk';
import type { ContentId } from '@pioneer/rules/sdk';
import { describe, expect, it, vi } from 'vitest';

import { provideEntryPreviews } from '../entry-preview/entry-preview';
import type { EntryPreview, EntryPreviews } from '../entry-preview/entry-preview';
import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import { TraitChip } from './trait-chip.component';
import { DEADLY_D8, FIRE, HELD_TRAIT_PREVIEWS, MANIPULATE, NOT_A_TRAIT } from './trait-chip.fixtures';

async function render(
  previews: EntryPreviews,
  inputs: ComponentInputs<TraitChip>,
): Promise<ComponentFixture<TraitChip>> {
  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting(), provideEntryPreviews(previews)] });
  const fixture = TestBed.createComponent(TraitChip);

  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }

  await fixture.whenStable();

  return fixture;
}

// SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
const text = (fixture: ComponentFixture<unknown>): string => (fixture.nativeElement as HTMLElement).textContent.trim();

const stops = (fixture: ComponentFixture<unknown>): NodeListOf<Element> =>
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  (fixture.nativeElement as HTMLElement).querySelectorAll('[tabindex="0"]');

/** Focuses the chip and waits for the card to show `shown`. */
async function expectCard(fixture: ComponentFixture<unknown>, shown: string): Promise<void> {
  stops(fixture)[0]?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(document.querySelector('[role="tooltip"]')?.textContent).toContain(shown);
  });
}

describe(TraitChip, () => {
  it('shows the producer label before anything else', async () => {
    const fixture = await render(HELD_TRAIT_PREVIEWS, { trait: FIRE, label: 'Flame' });

    expect(text(fixture)).toBe('Flame');
  });

  it('shows the loaded entry name when the producer gave none', async () => {
    const fixture = await render(HELD_TRAIT_PREVIEWS, { trait: DEADLY_D8 });

    expect(text(fixture)).toBe('Deadly d8');
  });

  it('reads the slug as words when no name is known, never the raw slug', async () => {
    const fixture = await render(HELD_TRAIT_PREVIEWS, { trait: NOT_A_TRAIT });

    expect(text(fixture)).toBe('Not a trait');
  });

  it('is a plain chip, with no tab stop and no error, for a slug the page cannot preview', async () => {
    const fixture = await render(HELD_TRAIT_PREVIEWS, { trait: NOT_A_TRAIT });

    expect(stops(fixture)).toHaveLength(0);
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('fr-badge')).toHaveLength(1);
  });

  it('wears the tone it is given', async () => {
    const fixture = await render(HELD_TRAIT_PREVIEWS, { trait: FIRE, tone: BadgeTone.Warning });

    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    expect((fixture.nativeElement as HTMLElement).querySelector('fr-badge span')?.className).toContain('warning');
  });

  it('leaves the colour to the badge: the wrapping text sets none', async () => {
    const fixture = await render(HELD_TRAIT_PREVIEWS, { trait: FIRE, tone: BadgeTone.Warning });

    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('fr-text > span')).not.toBeNull();
    expect(host.querySelector('fr-text > span[class*="text-fg-"]')).toBeNull();
  });

  it('opens the trait card when focused, and shows its text', async () => {
    const fixture = await render(HELD_TRAIT_PREVIEWS, { trait: FIRE });

    expect(stops(fixture)).toHaveLength(1);
    await expectCard(fixture, 'deal fire damage');
  });

  it('opens a trait with no text on a card that names it', async () => {
    const fixture = await render(HELD_TRAIT_PREVIEWS, { trait: MANIPULATE });

    expect(stops(fixture)).toHaveLength(1);
    await expectCard(fixture, 'Manipulate');
  });

  it('fetches the trait when the page holds none, and names an unknown one as missing', async () => {
    const asked: Array<ContentId> = [];

    const load = async (id: ContentId): Promise<EntryPreview | undefined> => {
      asked.push(id);

      return undefined;
    };

    const fixture = await render({ preview: (): undefined => undefined, load }, { trait: NOT_A_TRAIT });

    stops(fixture)[0]?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(asked).toStrictEqual([traitId(NOT_A_TRAIT)]);
    });
  });
});
