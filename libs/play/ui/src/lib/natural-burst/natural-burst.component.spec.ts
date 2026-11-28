import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { Natural } from '../roll-stage/roll-presentation';
import { NaturalBurst } from './natural-burst.component';

async function render(natural: Natural): Promise<HTMLElement> {
  TestBed.resetTestingModule();
  const fixture: ComponentFixture<NaturalBurst> = TestBed.createComponent(NaturalBurst);
  fixture.componentRef.setInput('natural', natural);
  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const host = fixture.nativeElement as HTMLElement;
  const flash = host.querySelector('fr-screen-flash');

  if (!(flash instanceof HTMLElement)) {
    throw new TypeError('the burst renders a screen flash');
  }

  return flash;
}

describe(NaturalBurst, () => {
  it('flashes gold for a natural 20, without shaking', async () => {
    const flash = await render(Natural.High);
    expect([...flash.classList]).toStrictEqual(expect.arrayContaining(['bg-celebrate', 'animate-flash']));
    expect([...flash.classList]).not.toContain('animate-flash-shake');
  });

  it('flashes red for a natural 1, and shakes', async () => {
    const flash = await render(Natural.Low);
    expect([...flash.classList]).toStrictEqual(expect.arrayContaining(['bg-alarm', 'animate-flash-shake']));
  });
});
