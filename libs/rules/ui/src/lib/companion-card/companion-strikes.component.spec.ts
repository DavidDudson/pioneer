import { TestBed } from '@angular/core/testing';
import { Trait } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import type { CompanionCardCheck, CompanionCardDamage, CompanionCardStrike } from './companion-card';
import { CompanionStrikes } from './companion-strikes.component';

const JAWS: CompanionCardStrike = {
  key: 'jaws',
  name: 'Jaws',
  attack: 9,
  damage: '1d8+2 piercing',
  expression: '1d8+2',
  traits: [Trait.parse('agile'), Trait.parse('magical')],
};

/** The rendered strikes and what pressing their buttons asked for. */
interface Rendered {
  readonly host: HTMLElement;
  readonly events: Array<CompanionCardCheck | CompanionCardDamage>;
}

async function render(strikes: ReadonlyArray<CompanionCardStrike>): Promise<Rendered> {
  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting()] });
  const fixture = TestBed.createComponent(CompanionStrikes);
  fixture.componentRef.setInput('strikes', strikes);
  await fixture.whenStable();

  const events: Array<CompanionCardCheck | CompanionCardDamage> = [];

  fixture.componentInstance.checked.subscribe((check) => {
    events.push(check);
  });

  fixture.componentInstance.damaged.subscribe((damage) => {
    events.push(damage);
  });

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const host = fixture.nativeElement as HTMLElement;

  return { host, events };
}

function buttonNamed(host: HTMLElement, name: string): HTMLElement | undefined {
  return [...host.querySelectorAll<HTMLElement>('button')].find((button) => button.getAttribute('aria-label') === name);
}

describe(CompanionStrikes, () => {
  it('shows the attack modifier and the damage', async () => {
    const { host } = await render([JAWS]);

    expect(host.textContent).toContain('+9');
    expect(host.textContent).toContain('1d8+2 piercing');
  });

  it('shows the traits of each attack beside its damage', async () => {
    const { host } = await render([JAWS]);
    const badges = [...host.querySelectorAll('pio-trait-chip')].map((chip) => chip.textContent.trim());

    expect(badges).toStrictEqual(['Agile', 'Magical']);
  });

  it('asks to roll the attack with its modifier', async () => {
    const { host, events } = await render([JAWS]);
    buttonNamed(host, 'Roll Jaws attack +9')?.click();

    expect(events).toStrictEqual([{ name: 'Jaws', modifier: 9, sources: [] }]);
  });

  it('names what the attack and the damage are made of when the roll is asked for', async () => {
    const lines = [{ name: 'Proficiency', value: 4 }];
    const { host, events } = await render([{ ...JAWS, attackLines: lines, damageLines: lines }]);
    buttonNamed(host, 'Roll Jaws attack +9')?.click();
    buttonNamed(host, 'Roll damage for Jaws')?.click();

    expect(events).toStrictEqual([
      { name: 'Jaws', modifier: 9, sources: ['Proficiency +4'] },
      { name: 'Jaws', expression: '1d8+2', sources: ['Proficiency +4'] },
    ]);
  });

  it('asks to roll the damage with its dice', async () => {
    const { host, events } = await render([JAWS]);
    buttonNamed(host, 'Roll damage for Jaws')?.click();

    expect(events).toStrictEqual([{ name: 'Jaws', expression: '1d8+2', sources: [] }]);
  });

  it('offers no damage roll for flat damage', async () => {
    const { host } = await render([{ ...JAWS, expression: undefined, damage: '3 bludgeoning' }]);

    expect(buttonNamed(host, 'Roll damage for Jaws')?.hasAttribute('disabled')).toBe(true);
  });
});
