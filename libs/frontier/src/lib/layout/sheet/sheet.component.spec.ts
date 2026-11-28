import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { element, part, renderProjected } from '../../testing/render-projected';
import { Sheet } from './sheet.component';

interface Rendered {
  root: HTMLElement;
}

async function render(): Promise<Rendered> {
  const root = await renderProjected(Sheet, { title: 'Fireball', titleId: 'sheet-title' }, [
    element('p', 'A burst of flame'),
  ]);

  return { root };
}

describe(Sheet, () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideFrontierI18nTesting()] });
  });

  it('shows the title as a level 2 heading in an element with the given id', async () => {
    const { root } = await render();

    expect(part(root, 'h2').textContent.trim()).toBe('Fireball');
    expect(part(root, 'h2').closest('[tabindex="-1"]')?.id).toBe('sheet-title');
  });

  it('projects its content below the header', async () => {
    const { root } = await render();

    expect(part(root, 'p').textContent).toBe('A burst of flame');
  });

  it('names the close button after the title', async () => {
    const { root } = await render();

    expect(part(root, 'button').getAttribute('aria-label')).toBe('Close Fireball');
  });

  it('can take focus to its title, which is not a tab stop', async () => {
    const { root } = await render();
    document.body.append(root);
    const title = part(root, '[tabindex="-1"]');
    root.querySelector<HTMLElement>('button')?.focus();

    expect(document.activeElement).not.toBe(title);

    title.focus();

    expect(document.activeElement).toBe(title);
    root.remove();
  });
});
