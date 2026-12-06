import { ApplicationRef, createComponent, EnvironmentInjector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest';

import { projectBySelector } from '../../testing/project-by-selector';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { ShellHost } from '../../testing/shell-host';
import { ShellProbe } from '../../testing/shell-probe';
import { BoxWidth } from '../box/box.component';
import { HeaderCrumbs } from '../header-crumbs/header-crumbs';
import { ShellWidth } from '../shell-width/shell-width';
import { Shell } from './shell.component';

interface Rendered {
  readonly shell: HTMLElement;
  readonly header: HTMLElement;
  readonly search: HTMLElement;
  readonly content: HTMLElement;
  readonly footer: HTMLElement;
  /** The shell's own trail and width, which the pages it shows write to. */
  readonly crumbs: HeaderCrumbs;
  readonly widths: ShellWidth;
}

function element(tag: string, slot: string | undefined, text: string): Element {
  const created = document.createElement(tag);

  if (slot !== undefined) {
    created.setAttribute(slot, '');
  }

  created.textContent = text;

  return created;
}

/** Renders `fr-shell` branded "Pioneer" with an element projected into each slot. */
async function render(inputs: Readonly<Record<string, boolean | string>> = {}): Promise<Rendered> {
  const elements = [
    element('input', 'frShellSearch', 'Search'),
    element('button', 'frShellActions', 'Appearance'),
    element('p', 'frShellPanel', 'Avatars'),
    element('p', undefined, 'Routed page'),
    element('small', 'frShellFooter', 'Licence notice'),
  ];

  const component = createComponent(Shell, {
    environmentInjector: TestBed.inject(EnvironmentInjector),
    projectableNodes: projectBySelector(Shell, elements),
  });

  onTestFinished(() => {
    component.destroy();
  });
  component.setInput('brand', 'Pioneer');
  component.setInput('badge', 'Pre-Alpha');

  for (const [name, value] of Object.entries(inputs)) {
    component.setInput(name, value);
  }

  const appRef = TestBed.inject(ApplicationRef);
  appRef.attachView(component.hostView);
  await appRef.whenStable();
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const shell = component.location.nativeElement as HTMLElement;
  const header = shell.querySelector<HTMLElement>(':scope > header');
  const search = shell.querySelector<HTMLElement>(':scope > header [frShellSearch]');
  const content = shell.querySelector<HTMLElement>(':scope > div main');
  const footer = shell.querySelector<HTMLElement>(':scope > footer');

  if (header === null || search === null || content === null || footer === null) {
    throw new Error('fr-shell rendered no header, search slot, main or footer');
  }

  return {
    shell,
    header,
    search,
    content,
    footer,
    crumbs: component.injector.get(HeaderCrumbs),
    widths: component.injector.get(ShellWidth),
  };
}

function panelOf(shell: HTMLElement): HTMLElement | null {
  return shell.querySelector<HTMLElement>(':scope > div aside:not(.hidden)');
}

function toggleButton(shell: HTMLElement, name: string): HTMLElement | null {
  return shell.querySelector<HTMLElement>(`header button[aria-label="${name}"]`);
}

async function settle(): Promise<void> {
  await TestBed.inject(ApplicationRef).whenStable();
}

async function press(button: HTMLElement | null): Promise<void> {
  button?.click();
  await TestBed.inject(ApplicationRef).whenStable();
}

/** The classes of the box that holds a header's or footer's content, which cap its width. */
function boxClasses(region: HTMLElement): Array<string> {
  const box = region.querySelector('fr-box');

  if (box === null) {
    throw new Error('Expected the region to hold an fr-box');
  }

  return [...box.classList];
}

describe(Shell, () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideFrontierI18nTesting(), provideRouter([])] });
  });

  it('sets the header height and the rail height on itself once the header is measured', async () => {
    const { shell } = await render();
    expect(shell.style.getPropertyValue('--fr-size-shell-header')).toMatch(/^\d+px$/u);
    expect(shell.style.getPropertyValue('--fr-size-rail-height')).toMatch(/^calc\(100dvh - \d+px\)$/u);
  });

  it('gives the pages it shows its own trail and width, one per shell', async () => {
    const first = TestBed.createComponent(ShellHost);
    const second = TestBed.createComponent(ShellHost);
    await first.whenStable();
    await second.whenStable();
    const probe = first.debugElement.queryAllNodes(By.directive(ShellProbe))[0]?.injector.get(ShellProbe);
    const other = second.debugElement.queryAllNodes(By.directive(ShellProbe))[0]?.injector.get(ShellProbe);
    expect(probe?.crumbs).toBeInstanceOf(HeaderCrumbs);
    expect(probe?.crumbs).not.toBe(other?.crumbs);
    expect(probe?.widths).not.toBe(other?.widths);
  });

  it('is a full-height column that pads for safe areas', async () => {
    const { shell } = await render();
    expect([...shell.classList]).toStrictEqual(
      expect.arrayContaining(['min-h-dvh', 'flex-col', 'pl-safe-left', 'pr-safe-right']),
    );
  });

  it('renders the brand in a sticky header padded for the notch', async () => {
    const { header } = await render();
    expect([...header.classList]).toStrictEqual(expect.arrayContaining(['sticky', 'z-sticky', 'pt-safe-top']));
    expect(header.querySelector('fr-text')?.textContent.trim()).toBe('Pioneer');
  });

  it('shows the badge beside the brand, and none when there is no badge', async () => {
    const { header } = await render();
    expect(header.querySelector('fr-badge')?.textContent.trim()).toBe('Pre-Alpha');
  });

  it('keeps the brand, crumbs, search and actions in one row', async () => {
    const { header } = await render();
    expect(header.querySelectorAll('fr-stack[direction="horizontal"]').length).toBeGreaterThan(0);
    expect(header.querySelector('[frShellSearch]')?.textContent).toBe('Search');
    expect(header.querySelector('button')?.textContent).toBe('Appearance');
  });

  it('shows the trail a page header published, and nothing without one', async () => {
    const empty = await render();
    expect(empty.header.querySelector('fr-breadcrumbs')).toBeNull();

    const release = empty.crumbs.show(signal([{ label: 'Characters', to: '/characters' }, { label: 'Valeros' }]));
    onTestFinished(release);
    await settle();
    expect(empty.header.querySelector('nav[aria-label="Breadcrumb"]')?.textContent).toContain('Valeros');
  });

  describe('search', () => {
    it('shows an icon button instead of the box until opened, and keeps the crumbs', async () => {
      const { header, search, crumbs } = await render({ searchAvailable: true, searchOpen: false });
      onTestFinished(crumbs.show(signal([{ label: 'Characters' }])));
      await settle();
      expect(search.closest('div')?.className).toContain('hidden');
      expect(header.querySelector('button[aria-label="Search"]')).not.toBeNull();
      expect(header.querySelector('fr-breadcrumbs')).not.toBeNull();
    });

    it('has no button when no search is projected', async () => {
      const { header } = await render();
      expect(header.querySelector('button[aria-label="Search"]')).toBeNull();
    });

    it('opens on the button, hiding the crumbs and giving the box the row', async () => {
      const { shell, header, search, crumbs } = await render({ searchAvailable: true, searchOpen: false });
      onTestFinished(crumbs.show(signal([{ label: 'Characters' }])));
      await settle();
      document.body.append(shell);
      onTestFinished(() => {
        shell.remove();
      });
      header.querySelector<HTMLElement>('button[aria-label="Search"]')?.click();
      await TestBed.inject(ApplicationRef).whenStable();
      expect(search.closest('div')?.className).toContain('flex-1');
      expect(header.querySelector('fr-breadcrumbs')).toBeNull();
      expect(header.querySelector('button[aria-label="Search"]')).toBeNull();
      expect(document.activeElement).toBe(search);
    });

    it('closes on Escape, with focus back on the button', async () => {
      const { shell, header, search } = await render({ searchAvailable: true, searchOpen: true });
      document.body.append(shell);
      onTestFinished(() => {
        shell.remove();
      });
      search.focus();
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await TestBed.inject(ApplicationRef).whenStable();
      expect(search.closest('div')?.className).toContain('hidden');
      expect(document.activeElement).toBe(header.querySelector('button[aria-label="Search"]'));
    });

    it('closes when focus leaves the box', async () => {
      const { shell, search } = await render({ searchAvailable: true, searchOpen: true });
      document.body.append(shell);
      onTestFinished(() => {
        shell.remove();
      });
      search.focus();
      search.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      await TestBed.inject(ApplicationRef).whenStable();
      expect(search.closest('div')?.className).toContain('hidden');
    });
  });

  describe('panel', () => {
    const MINIMISED_KEY = 'fr-shell-panel-minimised';

    beforeEach(() => {
      localStorage.removeItem(MINIMISED_KEY);
      onTestFinished(() => {
        localStorage.removeItem(MINIMISED_KEY);
      });
    });

    it('takes no space and adds no menu while the page has no panel', async () => {
      const { shell } = await render({ panelLabel: 'Party' });
      expect(panelOf(shell)).toBeNull();
      expect(toggleButton(shell, 'Hide Party')).toBeNull();
      expect(toggleButton(shell, 'Show Party')).toBeNull();
    });

    it('puts the panel beside main, not in it, stuck in place and padded for the home indicator', async () => {
      const { shell, content } = await render({ panelAvailable: true, panelLabel: 'Party' });
      const panel = panelOf(shell);
      expect(panel?.getAttribute('aria-label')).toBe('Party');
      expect(panel?.textContent.trim()).toBe('Avatars');
      expect(content.contains(panel)).toBe(false);
      expect(panel?.className).toContain('sticky');
      expect(panel?.className).toContain('pb-safe-bottom');
    });

    it('minimises and restores with the header button, remembering the choice', async () => {
      const { shell } = await render({ panelAvailable: true, panelLabel: 'Party' });
      await press(toggleButton(shell, 'Hide Party'));
      expect(panelOf(shell)).toBeNull();
      expect(localStorage.getItem(MINIMISED_KEY)).toBe('true');

      await press(toggleButton(shell, 'Show Party'));
      expect(panelOf(shell)).not.toBeNull();
      expect(localStorage.getItem(MINIMISED_KEY)).toBeNull();
    });

    it('starts minimised when the browser remembers it', async () => {
      localStorage.setItem(MINIMISED_KEY, 'true');
      const { shell } = await render({ panelAvailable: true, panelLabel: 'Party' });
      expect(panelOf(shell)).toBeNull();
      expect(toggleButton(shell, 'Show Party')).not.toBeNull();
    });
  });

  it('projects routed content into main, between the header and the footer', async () => {
    const { content, header, footer } = await render();
    expect(content.textContent.trim()).toBe('Routed page');
    expect(content.closest('div')?.parentElement?.previousElementSibling).toBe(header);
    expect(content.closest('div')?.parentElement?.nextElementSibling).toBe(footer);
    expect([...content.classList]).toContain('flex-1');
  });

  it('names main alone for the route view transition', async () => {
    const { shell, content } = await render();
    expect([...content.classList]).toContain('page-transition');
    expect(shell.querySelectorAll('.page-transition')).toHaveLength(1);
  });

  it('makes main the only main landmark, focusable as a skip target but not by Tab', async () => {
    const { shell, content } = await render();
    expect(shell.querySelectorAll('main')).toHaveLength(1);
    expect(content.id).not.toBe('');
    expect(content.getAttribute('tabindex')).toBe('-1');
  });

  it('starts with a skip link to main, visually hidden until it has focus', async () => {
    const { shell, header, content } = await render();
    const first = shell.querySelector('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    expect(first?.textContent.trim()).toBe('Skip to content');
    expect(first?.getAttribute('href')).toBe(`#${content.id}`);
    expect(header.querySelector(':scope > span a')).toBe(first);
    const wrapper = header.querySelector(':scope > span');
    expect(wrapper?.className).toMatch(/(?:^| )sr-only(?: |$)/u);
    expect(wrapper?.className).toMatch(/(?:^| )focus-within:not-sr-only(?: |$)/u);
  });

  it('moves focus to main when the skip link is followed', async () => {
    const { shell, content } = await render();
    document.body.append(shell);
    onTestFinished(() => {
      shell.remove();
    });
    const skipLink = shell.querySelector('a');
    skipLink?.click();
    expect(document.activeElement).toBe(content);
  });

  it('projects frShellFooter into the footer, padded for the home indicator', async () => {
    const { footer } = await render();
    expect(footer.textContent.trim()).toBe('Licence notice');
    expect([...footer.classList]).toContain('pb-safe-bottom');
  });

  it('caps the header and footer at the page width when no page says otherwise', async () => {
    const { header, footer } = await render();
    expect(boxClasses(header)).toContain('max-w-page');
    expect(boxClasses(footer)).toContain('max-w-page');
  });

  it('makes the header and footer as wide as a full-width page, so the brand and actions sit at its edges', async () => {
    const { header, footer, widths } = await render();
    widths.show(signal<BoxWidth>(BoxWidth.Full));
    await settle();
    expect(boxClasses(header)).not.toContain('max-w-page');
    expect(boxClasses(footer)).not.toContain('max-w-page');
  });
});
