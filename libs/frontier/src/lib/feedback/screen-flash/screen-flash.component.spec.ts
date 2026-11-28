import { ApplicationRef, createComponent, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, onTestFinished } from 'vitest';

import { FlashTone, ScreenFlash } from './screen-flash.component';

/** Renders `fr-screen-flash` of `tone` and returns its host. */
async function render(tone: FlashTone): Promise<HTMLElement> {
  const flash = createComponent(ScreenFlash, { environmentInjector: TestBed.inject(EnvironmentInjector) });
  onTestFinished(() => {
    flash.destroy();
  });
  flash.setInput('tone', tone);
  const appRef = TestBed.inject(ApplicationRef);
  appRef.attachView(flash.hostView);
  await appRef.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return flash.location.nativeElement as HTMLElement;
}

describe(ScreenFlash, () => {
  it('is hidden from screen readers and takes no click', async () => {
    const host = await render(FlashTone.Celebrate);
    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect([...host.classList]).toContain('pointer-events-none');
  });

  it('is gold when celebrating, and only flashes', async () => {
    const host = await render(FlashTone.Celebrate);
    expect([...host.classList]).toStrictEqual(expect.arrayContaining(['bg-celebrate', 'animate-flash']));
  });

  it('is red when alarming, and shakes as well', async () => {
    const host = await render(FlashTone.Alarm);
    expect([...host.classList]).toStrictEqual(expect.arrayContaining(['bg-alarm', 'animate-flash-shake']));
  });
});
