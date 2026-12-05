import { TestBed } from '@angular/core/testing';
import { Size, Trait } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import { CompanionCardMovement, CompanionCardStatus, CompanionCardTier } from './companion-card';
import type { CompanionCardView } from './companion-card';
import { CompanionCard } from './companion-card.component';

const BRUNO: CompanionCardView = {
  name: 'Bruno',
  species: 'Bear',
  tier: CompanionCardTier.Mature,
  size: Size.Large,
  status: CompanionCardStatus.Active,
  hitPoints: { current: 38, max: 38, temp: 0 },
  armorClass: 22,
  saves: { fortitude: 11, reflex: 9, will: 8 },
  perception: 8,
  strikes: [
    { key: 'jaws', name: 'Jaws', attack: 9, damage: '1d8+2 piercing', expression: '1d8+2' },
    { key: 'claw', name: 'Claw', attack: 9, damage: '1d6+2 slashing', expression: '1d6+2' },
  ],
  skills: [{ name: 'Athletics', modifier: 9 }],
  speeds: [{ movement: CompanionCardMovement.Land, feet: 35 }],
  senses: ['Low-light vision'],
  traits: [Trait.parse('minion')],
};

async function render(companion: CompanionCardView): Promise<string> {
  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting()] });
  const fixture = TestBed.createComponent(CompanionCard);
  fixture.componentRef.setInput('companion', companion);
  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const host = fixture.nativeElement as HTMLElement;

  return host.textContent.replaceAll(/\s+/gu, ' ');
}

describe(CompanionCard, () => {
  it('shows the Support Benefit and the advanced maneuver when content holds them', async () => {
    const text = await render({ ...BRUNO, support: 'Extra 1d8 damage.', maneuver: 'Bear Hug' });

    expect(text).toContain('Extra 1d8 damage.');
    expect(text).toContain('Bear Hug');
  });

  it('marks the Support Benefit active while the companion is supporting', async () => {
    const text = await render({ ...BRUNO, support: 'Extra 1d8 damage.', supporting: true });

    expect(text).toContain('Active until your next turn');
  });

  it('leaves the Support Benefit unmarked when the companion is not supporting', async () => {
    const text = await render({ ...BRUNO, support: 'Extra 1d8 damage.' });

    expect(text).not.toContain('Active until your next turn');
  });

  it('lists what the armor class is made of under it', async () => {
    const text = await render({
      ...BRUNO,
      breakdowns: {
        hitPoints: [{ name: 'Species', value: 8 }],
        armorClass: [
          { name: 'Base', value: 10 },
          { name: 'DEX modifier', value: 2 },
        ],
        fortitude: [],
        reflex: [],
        will: [],
        perception: [],
      },
    });

    expect(text).toContain('Base+10');
    expect(text).toContain('DEX modifier+2');
  });

  it('rolls nothing for a dead companion', async () => {
    const text = await render({ ...BRUNO, status: CompanionCardStatus.Dead });

    const rolls = document.querySelectorAll(
      'pio-companion-strikes button:not([disabled]), pio-companion-skills button:not([disabled])',
    );

    expect(text).toContain('Jaws');
    expect(rolls).toHaveLength(0);
  });

  it('lists each attack with its modifier and damage', async () => {
    const text = await render(BRUNO);

    expect(text).toContain('Jaws');
    expect(text).toContain('1d8+2 piercing');
  });

  it('shows the name, species, tier, size and status of an active companion', async () => {
    const text = await render(BRUNO);

    expect(text).toContain('Bruno');
    expect(text).toContain('Bear');
    expect(text).toContain('Mature');
    expect(text).toContain('Large');
    expect(text).toContain('Active');
  });

  it('shows the numbers and senses of an active companion', async () => {
    const text = await render(BRUNO);

    expect(text).toContain('+11');
    expect(text).toContain('Low-light vision');
  });

  it('says a dead companion is dead and keeps its numbers', async () => {
    const text = await render({ ...BRUNO, status: CompanionCardStatus.Dead });

    expect(text).toContain('Dead');
    expect(text).toContain('Fortitude');
  });

  it('says an away companion is away and keeps its numbers', async () => {
    const text = await render({ ...BRUNO, status: CompanionCardStatus.Away });

    expect(text).toContain('Away');
    expect(text).toContain('Fortitude');
  });

  it('names no rider when there is none', async () => {
    await expect(render(BRUNO)).resolves.not.toContain('Mounted');
  });

  it('names a rider when there is one', async () => {
    await expect(render({ ...BRUNO, mounted: true })).resolves.toContain('Mounted');
  });

  it('names no temporary Hit Points when there are none', async () => {
    await expect(render(BRUNO)).resolves.not.toContain('temporary');
  });

  it('names temporary Hit Points when there are some', async () => {
    await expect(render({ ...BRUNO, hitPoints: { current: 20, max: 38, temp: 5 } })).resolves.toContain('5 temporary');
  });
});
