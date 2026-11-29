import { ApplicationRef, createComponent, EnvironmentInjector, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest';

import { ShellPanelState } from './shell-panel-state';
import { ShellPanel } from './shell-panel.component';

const MINIMISED_KEY = 'fr-shell-panel-minimised';

interface Rendered {
  readonly panel: HTMLElement;
  readonly state: ShellPanelState;
}

async function render(inputs: Readonly<Record<string, boolean | string>>): Promise<Rendered> {
  const state = TestBed.inject(ShellPanelState);

  const component = createComponent(ShellPanel, {
    environmentInjector: TestBed.inject(EnvironmentInjector),
    elementInjector: TestBed.inject(Injector),
    hostElement: document.createElement('aside'),
  });

  onTestFinished(() => {
    component.destroy();
  });

  for (const [name, value] of Object.entries(inputs)) {
    component.setInput(name, value);
  }

  const appRef = TestBed.inject(ApplicationRef);
  appRef.attachView(component.hostView);
  await appRef.whenStable();

  // SAFETY: the host element was created as an `aside` above; nativeElement is typed any.
  return { panel: component.location.nativeElement as HTMLElement, state };
}

describe(ShellPanel, () => {
  beforeEach(() => {
    localStorage.removeItem(MINIMISED_KEY);
    TestBed.configureTestingModule({ providers: [ShellPanelState] });
    onTestFinished(() => {
      localStorage.removeItem(MINIMISED_KEY);
    });
  });

  it('is hidden while the page has no panel', async () => {
    const { panel } = await render({});
    expect(panel.classList).toContain('hidden');
  });

  it('is a labelled landmark stuck beside the page, padded for the home indicator', async () => {
    const { panel } = await render({ available: true, label: 'Party' });
    expect(panel.getAttribute('aria-label')).toBe('Party');
    expect([...panel.classList]).toStrictEqual(expect.arrayContaining(['sticky', 'pb-safe-bottom']));
    expect(panel.classList).not.toContain('hidden');
  });

  it('hides when the state is toggled, and comes back', async () => {
    const { panel, state } = await render({ available: true, label: 'Party' });
    state.toggle();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(panel.classList).toContain('hidden');
    expect(localStorage.getItem(MINIMISED_KEY)).toBe('true');

    state.toggle();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(panel.classList).not.toContain('hidden');
    expect(localStorage.getItem(MINIMISED_KEY)).toBeNull();
  });

  it('starts hidden when the browser remembers the choice', async () => {
    localStorage.setItem(MINIMISED_KEY, 'true');
    const { panel, state } = await render({ available: true, label: 'Party' });
    expect(state.minimised()).toBe(true);
    expect(panel.classList).toContain('hidden');
  });

  it('names the toggle by what it does next', async () => {
    const { state } = await render({ available: true });
    expect(state.toggleKey()).toBe('frontier.shell.hidePanel');
    state.toggle();
    expect(state.toggleKey()).toBe('frontier.shell.showPanel');
  });
});
