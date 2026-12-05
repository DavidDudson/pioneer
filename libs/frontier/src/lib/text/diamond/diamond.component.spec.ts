import { ApplicationRef, createComponent, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, onTestFinished } from 'vitest';

import { BadgeTone } from '../badge/badge.component';
import { Diamond } from './diamond.component';

async function render(tone: BadgeTone): Promise<HTMLElement> {
  const diamond = createComponent(Diamond, {
    environmentInjector: TestBed.inject(EnvironmentInjector),
    projectableNodes: [[document.createTextNode('E')]],
  });

  onTestFinished(() => {
    diamond.destroy();
  });

  diamond.setInput('tone', tone);

  const appRef = TestBed.inject(ApplicationRef);
  appRef.attachView(diamond.hostView);
  await appRef.whenStable();
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const frame = (diamond.location.nativeElement as HTMLElement).querySelector('span');

  if (frame === null) {
    throw new Error('fr-diamond rendered no <span>');
  }

  return frame;
}

const toneClasses = {
  neutral: ['border-line-default', 'bg-surface-sunken', 'text-fg-default'],
  accent: ['border-accent-line', 'bg-accent-subtle', 'text-accent-fg'],
  danger: ['border-danger-line', 'bg-danger-subtle', 'text-danger-fg'],
  success: ['border-success-line', 'bg-success-subtle', 'text-success-fg'],
  warning: ['border-warning-line', 'bg-warning-subtle', 'text-warning-fg'],
  info: ['border-info-line', 'bg-info-subtle', 'text-info-fg'],
} as const satisfies Record<BadgeTone, ReadonlyArray<string>>;

describe(Diamond, () => {
  it.each(Object.values(BadgeTone))('draws a %s diamond turned on its corner, in monospace', async (tone) => {
    const frame = await render(tone);

    expect([...frame.classList]).toStrictEqual(
      expect.arrayContaining(['turn-diamond', 'font-mono', 'border', ...toneClasses[tone]]),
    );
  });

  it('turns its content back so the text stays level', async () => {
    const frame = await render(BadgeTone.Neutral);

    expect(frame.firstElementChild?.classList.contains('turn-diamond-back')).toBe(true);
    expect(frame.textContent.trim()).toBe('E');
  });
});
