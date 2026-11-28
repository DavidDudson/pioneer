import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { Natural } from '../roll-stage/roll-presentation';
import { DiceOverlay } from './dice-overlay.component';

async function render(burst: Natural | undefined): Promise<HTMLElement> {
  TestBed.resetTestingModule();
  const fixture = TestBed.createComponent(DiceOverlay);
  fixture.componentRef.setInput('burst', burst);
  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

describe(DiceOverlay, () => {
  it('covers the viewport without a burst while no natural die settled', async () => {
    const host = await render(undefined);
    expect(host.querySelector('fr-screen-overlay')).not.toBeNull();
    expect(host.querySelector('pio-natural-burst')).toBeNull();
  });

  it('flashes a burst over the dice for a natural 20 or natural 1', async () => {
    const high = await render(Natural.High);
    expect(high.querySelector('pio-natural-burst')).not.toBeNull();
    const low = await render(Natural.Low);
    expect(low.querySelector('pio-natural-burst')).not.toBeNull();
  });

  it('exposes the element the dice are drawn into', async () => {
    TestBed.resetTestingModule();
    const fixture = TestBed.createComponent(DiceOverlay);
    await fixture.whenStable();
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const host = fixture.nativeElement as HTMLElement;
    expect(host.contains(fixture.componentInstance.surface().nativeElement)).toBe(true);
  });
});
