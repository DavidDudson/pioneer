import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { ThemeChoice, ThemeFamily, ThemeStore } from '@pioneer/frontier';
import type { ThemeEntry } from '@pioneer/frontier';
import { provideI18n } from '@pioneer/shared/web';
import { afterEach, describe, expect, it } from 'vitest';

import { appMessages } from '../messages';
import { THEME_REGISTRY, ThemeMenu } from './theme-menu.component';

async function render(registry?: ReadonlyArray<ThemeEntry>): Promise<ComponentFixture<ThemeMenu>> {
  TestBed.configureTestingModule({
    providers: [
      provideI18n(appMessages),
      ...(registry === undefined ? [] : [{ provide: THEME_REGISTRY, useValue: registry }]),
    ],
  });
  const fixture = TestBed.createComponent(ThemeMenu);
  await fixture.whenStable();
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[aria-label]')?.click();
  await fixture.whenStable();

  return fixture;
}

function groups(): ReadonlyArray<HTMLElement> {
  return [...document.querySelectorAll<HTMLElement>('fr-dropdown-group')];
}

function optionNames(group: HTMLElement | undefined): ReadonlyArray<string> {
  return [...(group?.querySelectorAll('button') ?? [])].map((button) => button.textContent.trim());
}

describe(ThemeMenu, () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('lists Dynamic and every core theme in one group with no heading, and no empty Environments group', async () => {
    await render();

    expect(groups()).toHaveLength(1);
    expect(groups()[0]?.getAttribute('aria-label')).toBeNull();
    expect(optionNames(groups()[0])).toStrictEqual(['Dynamic', 'Frontier', 'Veil']);
    expect(document.body.textContent).not.toContain('Environments');
  });

  it('shows a family that has themes under its heading, and picking one sets the choice', async () => {
    const registry: ReadonlyArray<ThemeEntry> = [
      { name: 'frontier', family: ThemeFamily.Core, label: 'frontier.theme.frontier' },
      { name: 'veil', family: ThemeFamily.Environment, label: 'frontier.theme.veil' },
    ];

    await render(registry);
    const [core, environments] = groups();
    expect(optionNames(core)).toStrictEqual(['Dynamic', 'Frontier']);
    expect(environments?.getAttribute('aria-label')).toBe('Environments');
    expect(optionNames(environments)).toStrictEqual(['Veil']);

    environments?.querySelector('button')?.click();
    expect(TestBed.inject(ThemeStore).choice()).toBe(ThemeChoice.Veil);
  });
});
