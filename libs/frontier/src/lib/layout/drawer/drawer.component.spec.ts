import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest';

import type { ComponentInputs } from '../../testing/component-inputs';
import { dialog, fakeBrowser, observed } from '../../testing/fake-drawer-browser';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { element, part, renderProjected } from '../../testing/render-projected';
import { Drawer } from './drawer.component';

const settle = async (): Promise<void> => {
  await TestBed.inject(ApplicationRef).whenStable();
  await Promise.resolve();
};

/** Renders a drawer at `url` with a spell's detail projected. */
async function render(url: string, inputs: ComponentInputs<Drawer> = {}): Promise<HTMLElement> {
  await TestBed.inject(Router).navigateByUrl(url);
  const root = await renderProjected(Drawer, { title: 'Fireball', ...inputs }, [element('p', 'A burst of flame')]);
  document.body.append(root);
  onTestFinished(() => {
    root.remove();
  });
  await settle();

  return root;
}

/** Opens after the host is in the page, so the drawer can find the row it sits in. */
const renderOpen = async (): Promise<HTMLElement> => {
  const root = await render('/spells');
  await TestBed.inject(Router).navigateByUrl('/spells?drawer=open');
  await settle();

  return root;
};

const handle = (root: HTMLElement): HTMLElement => part(root, '[role="separator"]');

const step = (root: HTMLElement): string | null => handle(root).getAttribute('aria-valuenow');

/** Container widths in px either side of `lg`, which is 56rem: 896px at the default font size. */
const BELOW_LG = 600;
const ABOVE_LG = 1000;

const resizeTo = async (width: number): Promise<void> => {
  observed.resize(width);
  await settle();
};

const pointer = async (target: Element, type: string, clientX: number): Promise<void> => {
  target.dispatchEvent(new MouseEvent(type, { clientX, bubbles: true, cancelable: true }));
  await settle();
};

const keydown = async (target: Element, key: string): Promise<void> => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  await settle();
};

describe(Drawer, () => {
  beforeEach(() => {
    localStorage.clear();
    fakeBrowser();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }]), ...provideFrontierI18nTesting()],
    });
  });

  it('renders nothing while closed', async () => {
    const root = await render('/spells');
    expect(root.querySelector('aside, dialog')).toBeNull();
    expect(root.classList.contains('hidden')).toBe(true);
  });

  it('moves into the page on the enter pair and out on the exit pair', async () => {
    const root = await render('/spells');
    expect(root.className).toContain('duration-exit');
    await TestBed.inject(Router).navigateByUrl('/spells?drawer=open');
    await settle();
    expect(root.className).toContain('duration-enter');
    expect(part(root, 'aside').className).toContain('transition-fade-width');
  });

  it('opens from the query parameter as an aside named by its title, with its content', async () => {
    const root = await render('/spells?drawer=open');
    const title = part(root, 'h2');
    expect(part(root, 'aside').getAttribute('aria-labelledby')).toBe(title.closest('[tabindex="-1"]')?.id);
    expect(part(root, 'aside').hasAttribute('aria-label')).toBe(false);
    expect(title.textContent.trim()).toBe('Fireball');
    expect(part(root, 'p').textContent).toBe('A burst of flame');
  });

  it('opens when asked, writing the query parameter, and is docked, not a dialog', async () => {
    const root = await render('/spells', { open: true });
    expect(TestBed.inject(Router).url).toBe('/spells?drawer=open');
    expect(dialog.calls).toStrictEqual([]);
    expect(root.querySelector('dialog')).toBeNull();
  });

  it('measures the row it sits in, past a wrapper that takes no room', async () => {
    const root = await render('/spells');
    const wrapper = document.createElement('div');
    wrapper.style.display = 'contents';
    root.replaceWith(wrapper);
    wrapper.append(root);
    await TestBed.inject(Router).navigateByUrl('/spells?drawer=open');
    await settle();
    expect(observed.target).toBe(wrapper.parentElement);
  });

  it('moves focus to the title on open', async () => {
    const root = await render('/spells');
    await TestBed.inject(Router).navigateByUrl('/spells?drawer=open');
    await settle();
    expect(document.activeElement).toBe(part(root, '[tabindex="-1"]'));
  });

  it('closes from its button and drops only its query parameter', async () => {
    const root = await render('/spells?drawer=open&sort=name');
    part(root, 'button').click();
    await settle();
    expect(root.querySelector('aside')).toBeNull();
    expect(TestBed.inject(Router).url).toBe('/spells?sort=name');
  });

  it('closes on Escape while focus is inside it', async () => {
    const root = await render('/spells?drawer=open');
    await keydown(part(root, 'button'), 'Escape');
    expect(root.querySelector('aside')).toBeNull();
  });

  it('returns focus to what had it when the drawer opened', async () => {
    const opener = document.createElement('button');
    document.body.append(opener);
    onTestFinished(() => {
      opener.remove();
    });
    opener.focus();
    const root = await render('/spells?drawer=open');
    part(root, 'button').click();
    await settle();
    expect(document.activeElement).toBe(opener);
  });

  it('reads another parameter when told to', async () => {
    const root = await render('/spells?detail=open', { param: 'detail' });
    expect(root.querySelector('aside')).not.toBeNull();
  });

  describe('overlay below lg', () => {
    it('shows the open drawer as a modal dialog and takes no room in the page', async () => {
      const root = await renderOpen();
      await resizeTo(BELOW_LG);
      expect(dialog.calls).toStrictEqual(['showModal']);
      expect(part(root, 'dialog').getAttribute('aria-labelledby')).toBe(
        part(root, 'h2').closest('[tabindex="-1"]')?.id,
      );
      expect(root.classList.contains('contents')).toBe(true);
    });

    it('hides the resize handle and keeps the stored width', async () => {
      localStorage.setItem('fr-drawer-width', 'wide');
      const root = await renderOpen();
      await resizeTo(BELOW_LG);
      expect(root.querySelector('[role="separator"]')).toBeNull();
      expect(localStorage.getItem('fr-drawer-width')).toBe('wide');
    });

    it('closes on the dialog cancel (Escape), dropping the query parameter', async () => {
      const root = await renderOpen();
      await resizeTo(BELOW_LG);
      part(root, 'dialog').dispatchEvent(new Event('cancel', { cancelable: true }));
      await settle();
      expect(TestBed.inject(Router).url).toBe('/spells');
    });

    it('keeps its scroll position across closing', async () => {
      // The fake browser never opens the dialog, so lay it out as an open one with more content than room.
      const layout = document.createElement('style');
      layout.textContent = 'dialog { display: block !important; height: 100px; } dialog p { height: 500px; }';
      document.head.append(layout);
      onTestFinished(() => {
        layout.remove();
      });
      const root = await renderOpen();
      await resizeTo(BELOW_LG);
      const scrolled = part(root, 'dialog');
      scrolled.scrollTop = 40;
      const left = scrolled.scrollTop;
      expect(left).toBeGreaterThan(0);
      scrolled.dispatchEvent(new Event('scroll'));
      part(root, 'button').click();
      await settle();
      expect(root.querySelector('dialog')).toBeNull();
      await TestBed.inject(Router).navigateByUrl('/spells?drawer=open');
      await settle();
      expect(part(root, 'dialog').scrollTop).toBe(left);
    });

    it('returns focus to the opener on close', async () => {
      const opener = document.createElement('button');
      document.body.append(opener);
      onTestFinished(() => {
        opener.remove();
      });
      opener.focus();
      const root = await renderOpen();
      await resizeTo(BELOW_LG);
      part(root, 'button').click();
      await settle();
      expect(document.activeElement).toBe(opener);
    });

    it('switches between aside and dialog across lg without closing', async () => {
      const root = await renderOpen();
      await resizeTo(BELOW_LG);
      expect(root.querySelector('aside')).toBeNull();
      await resizeTo(ABOVE_LG);
      expect(root.querySelector('dialog')).toBeNull();
      expect(dialog.calls).toStrictEqual(['showModal']);
      expect(root.querySelector('aside')).not.toBeNull();
      expect(handle(root).getAttribute('aria-valuetext')).toBe('Default width');
    });
  });

  describe('focus across a mode swap', () => {
    it('goes back to the title when the swap took it with the old panel', async () => {
      const root = await renderOpen();
      part(root, 'button').focus();
      await resizeTo(BELOW_LG);
      expect(document.activeElement).toBe(part(root, '[tabindex="-1"]'));
      await resizeTo(ABOVE_LG);
      expect(document.activeElement).toBe(part(root, '[tabindex="-1"]'));
    });

    it('stays where the page has it', async () => {
      const outside = document.createElement('button');
      document.body.append(outside);
      onTestFinished(() => {
        outside.remove();
      });
      const root = await renderOpen();
      outside.focus();
      await resizeTo(BELOW_LG);
      expect(root.querySelector('dialog')).not.toBeNull();
      expect(document.activeElement).toBe(outside);
    });
  });

  describe('resize handle', () => {
    it('drags to the nearest width, measured from the panel edge', async () => {
      const root = await render('/spells?drawer=open');
      const panel = part(root, 'aside');
      const edge = 1000;
      Object.assign(panel, { getBoundingClientRect: (): DOMRect => new DOMRect(0, 0, edge, 0) });
      let holding = false;
      Object.assign(handle(root), {
        setPointerCapture: (): void => {
          holding = true;
        },
        releasePointerCapture: (): void => {
          holding = false;
        },
        hasPointerCapture: (): boolean => holding,
      });
      await pointer(handle(root), 'pointerdown', edge - 448);
      await pointer(handle(root), 'pointermove', edge - 600);
      expect(handle(root).getAttribute('aria-valuetext')).toBe('Wide');
      await pointer(handle(root), 'pointermove', edge - 330);
      expect(handle(root).getAttribute('aria-valuetext')).toBe('Narrow');
      expect(holding).toBe(true);
      await pointer(handle(root), 'pointerup', edge - 330);
      expect(holding).toBe(false);
    });

    it('is a vertical separator that reports the width step', async () => {
      const root = await render('/spells?drawer=open');

      const values = ['aria-orientation', 'aria-valuemin', 'aria-valuenow', 'aria-valuemax', 'aria-valuetext'].map(
        (name) => handle(root).getAttribute(name),
      );

      expect(values).toStrictEqual(['vertical', '0', '1', '2', 'Default width']);
    });

    it('widens on ArrowLeft, narrows on ArrowRight and stops at the ends', async () => {
      const root = await render('/spells?drawer=open');
      const steps: Array<string | null> = [];
      await keydown(handle(root), 'ArrowLeft');
      steps.push(step(root));
      await keydown(handle(root), 'ArrowLeft');
      steps.push(step(root));
      await keydown(handle(root), 'ArrowRight');
      steps.push(step(root));
      await keydown(handle(root), 'ArrowRight');
      steps.push(step(root));
      await keydown(handle(root), 'ArrowRight');
      steps.push(step(root));
      expect(steps).toStrictEqual(['2', '2', '1', '0', '0']);
    });

    it('jumps to the ends with Home and End', async () => {
      const root = await render('/spells?drawer=open');
      await keydown(handle(root), 'End');
      expect(handle(root).getAttribute('aria-valuetext')).toBe('Wide');
      await keydown(handle(root), 'Home');
      expect(handle(root).getAttribute('aria-valuetext')).toBe('Narrow');
    });

    it('sizes the docked drawer by token and remembers the width', async () => {
      const root = await render('/spells?drawer=open');
      await keydown(handle(root), 'End');
      expect(root.className).toContain('w-drawer-wide');
      expect(localStorage.getItem('fr-drawer-width')).toBe('wide');
    });

    it('starts at the remembered width', async () => {
      localStorage.setItem('fr-drawer-width', 'narrow');
      const root = await render('/spells?drawer=open');
      expect(root.className).toContain('w-drawer-narrow');
    });
  });
});
