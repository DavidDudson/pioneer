import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CharacterAvatar } from '@pioneer/frontier';
import type { AvatarRing } from '@pioneer/frontier';
import { describe, expect, it } from 'vitest';

import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import { VitalsAvatar } from './vitals-avatar.component';

interface AvatarInputs {
  readonly current: number | undefined;
  readonly max: number | undefined;
  readonly temp?: number;
  readonly failedSaves?: number;
}

/** The ring the avatar hands to `fr-character-avatar`. */
function ringOf(fixture: ComponentFixture<VitalsAvatar>): AvatarRing | undefined {
  const avatar: CharacterAvatar = fixture.debugElement.query(By.directive(CharacterAvatar)).componentInstance;

  return avatar.ring();
}

async function renderFixture(inputs: AvatarInputs): Promise<ComponentFixture<VitalsAvatar>> {
  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting()] });
  const fixture: ComponentFixture<VitalsAvatar> = TestBed.createComponent(VitalsAvatar);
  fixture.componentRef.setInput('name', 'Seelah');

  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }

  await fixture.whenStable();

  return fixture;
}

async function render(inputs: AvatarInputs): Promise<HTMLElement> {
  const fixture = await renderFixture(inputs);

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

function arcs(root: HTMLElement): ReadonlyArray<SVGSVGElement> {
  return [...root.querySelectorAll<SVGSVGElement>('fr-icon svg.size-full')];
}

describe(VitalsAvatar, () => {
  it('names the hit points for screen readers', async () => {
    const root = await render({ current: 12, max: 20 });
    expect(arcs(root)[0]?.querySelector('title')?.textContent).toBe('Hit points 12 of 20');
  });

  it('names temporary hit points too', async () => {
    const root = await render({ current: 12, max: 20, temp: 5 });
    expect(arcs(root)[0]?.querySelector('title')?.textContent).toBe('Hit points 12 of 20, plus 5 temporary');
  });

  it('fills the ring by the share of max, and draws temporary points after it', async () => {
    const root = await render({ current: 12, max: 20, temp: 4 });
    const [, fill, extra] = arcs(root);
    expect(fill?.querySelector('path')).not.toBeNull();
    expect(extra?.querySelector('path')).not.toBeNull();
  });

  it.each([
    [{ current: 12, max: 20, temp: 4 }, 0.6, 0.2],
    [{ current: 20, max: 20, temp: 5 }, 0.8, 0.2],
    [{ current: 30, max: 20, temp: 0 }, 1, 0],
    [{ current: -4, max: 20, temp: 0 }, 0, 0],
  ])('scales the ring for %j', async (inputs, fillShare, extraShare) => {
    const ring = ringOf(await renderFixture(inputs));
    expect(ring?.fillShare).toBeCloseTo(fillShare);
    expect(ring?.extraShare).toBeCloseTo(extraShare);
  });

  it('draws no extra without temporary points', async () => {
    const root = await render({ current: 12, max: 20 });
    expect(arcs(root)[2]?.querySelector('path')).toBeNull();
  });

  it.each([
    [20, 'text-success-fg'],
    [10, 'text-success-fg'],
    [9, 'text-warning-fg'],
    [8, 'text-warning-fg'],
    [5, 'text-warning-fg'],
    [4, 'text-danger-fg'],
  ])('tones the fill by remaining hit points (%d)', async (current, tone) => {
    const root = await render({ current, max: 20 });
    expect(arcs(root)[1]?.classList).toContain(tone);
  });

  it('draws no ring and no wounds without a max', async () => {
    const root = await render({ current: undefined, max: undefined });
    expect(root.querySelector('svg')).toBeNull();
    expect(root.querySelector('[class*="vignette-"]')).toBeNull();
  });

  it('shows no wounds above half HP', async () => {
    const root = await render({ current: 18, max: 20 });
    expect(root.querySelector('[class*="vignette-"]')).toBeNull();
    expect(root.querySelector('[class*="splatter-"]')).toBeNull();
    expect(root.querySelector('fr-icon svg:not(.size-full)')).toBeNull();
  });

  it('adds a vignette, a splatter and a Bloodied cue at half HP and below', async () => {
    const root = await render({ current: 5, max: 20 });
    expect(root.querySelector('.vignette-light')).not.toBeNull();
    expect(root.querySelector('.splatter-light')).not.toBeNull();
    expect(root.querySelector('fr-icon svg:not(.size-full) title')?.textContent).toBe('Bloodied');
  });

  it('is Dying at 0 HP with the strongest vignette', async () => {
    const root = await render({ current: 0, max: 20 });
    expect(root.querySelector('.vignette-full')).not.toBeNull();
    expect(root.querySelector('fr-icon svg:not(.size-full) title')?.textContent).toBe('Dying');
  });

  it.each([
    [1, 'darkness-dim'],
    [2, 'darkness-dark'],
    [3, 'darkness-black'],
  ])('blackens the portrait after %d failed saves', async (failedSaves, overlay) => {
    const root = await render({ current: 0, max: 20, failedSaves });
    expect(root.querySelector(`.${overlay}`)).not.toBeNull();
  });
});
