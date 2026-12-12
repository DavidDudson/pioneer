import { TestBed } from '@angular/core/testing';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { describe, expect, it, vi } from 'vitest';

import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import type { FamiliarAbilityView } from './familiar-abilities';
import { FamiliarAbilities } from './familiar-abilities.component';
import {
  AMPHIBIOUS,
  RECALL_FAMILIAR,
  RECALL_FAMILIAR_SPENT,
  SHARE_SENSES,
  SHARE_SENSES_PLAIN,
  SPELL_DELIVERY,
  spendNothing,
} from './familiar-abilities.fixtures';

async function render(
  abilities: ReadonlyArray<FamiliarAbilityView>,
  spend: (use: string) => Promise<void> = spendNothing,
): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting(), provideTanStackQuery(new QueryClient())] });
  const fixture = TestBed.createComponent(FamiliarAbilities);
  fixture.componentRef.setInput('abilities', abilities);
  fixture.componentRef.setInput('spend', spend);
  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

const textOf = (host: HTMLElement): string => host.textContent.replaceAll(/\s+/gu, ' ');

describe(FamiliarAbilities, () => {
  it('lists each ability by name with what kind it is', async () => {
    const text = textOf(await render([AMPHIBIOUS, RECALL_FAMILIAR]));

    expect(text).toContain('Amphibious');
    expect(text).toContain('Familiar ability');
    expect(text).toContain('Recall Familiar');
    expect(text).toContain('Master ability');
  });

  it('labels a master ability with the familiar it comes from', async () => {
    const text = textOf(await render([RECALL_FAMILIAR]));

    expect(text).toContain('Familiar: Pip');
  });

  it.each([
    [SHARE_SENSES, 'Perceiving through Pip: Low-light vision and Scent.'],
    [SHARE_SENSES_PLAIN, 'Perceiving through Pip.'],
    [SPELL_DELIVERY, 'Pip delivers your touch spells.'],
  ])('says what %# does through the familiar', async (ability, note) => {
    const text = textOf(await render([ability]));

    expect(text).toContain('Familiar: Pip');
    expect(text).toContain(note);
  });

  it('says nothing through the familiar for an ability that does neither', async () => {
    const text = textOf(await render([RECALL_FAMILIAR]));

    expect(text).not.toContain('Perceiving through');
    expect(text).not.toContain('delivers your touch spells');
  });

  it('opens an ability to its rules text and source', async () => {
    const text = textOf(await render([AMPHIBIOUS]));

    expect(text).toContain('swim Speed of 25 feet');
    expect(text).toContain('Player Core');
  });

  it('shows the uses left and a Use button for an ability with a frequency', async () => {
    const host = await render([RECALL_FAMILIAR]);

    expect(textOf(host)).toContain('1/1 uses');
    expect(host.querySelector('fr-async-button')).not.toBeNull();
  });

  it('spends the use under its key when Use is pressed', async () => {
    const spent: Array<string> = [];

    const host = await render([RECALL_FAMILIAR], async (use) => {
      spent.push(use);
    });

    host.querySelector('button')?.click();

    await vi.waitFor(() => {
      expect(spent).toStrictEqual(['recall-familiar']);
    });
  });

  it('says a used ability is used up and when it can be used again', async () => {
    const host = await render([RECALL_FAMILIAR_SPENT]);

    expect(textOf(host)).toContain('Used up.');
    expect(textOf(host)).toContain('Usable again');
    expect(textOf(host)).toContain('At the next daily preparation.');
    expect(host.querySelector('fr-async-button')).toBeNull();
  });

  it('shows no Use button for an ability without a frequency', async () => {
    const host = await render([AMPHIBIOUS]);

    expect(host.querySelector('fr-async-button')).toBeNull();
  });

  it('says so when no abilities are chosen', async () => {
    expect(textOf(await render([]))).toContain('No abilities chosen');
  });
});
