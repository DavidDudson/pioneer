import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Check } from 'lucide';
import { describe, expect, it } from 'vitest';

import type { ComponentInputs } from '../testing/component-inputs';
import { Size } from '../tokens';
import { Icon } from './icon.component';

async function render(inputs: ComponentInputs<Icon>): Promise<SVGElement> {
  const fixture = TestBed.createComponent(Icon);
  fixture.componentRef.setInput('icon', Check);

  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }

  await fixture.whenStable();

  // SAFETY: the 'svg' selector matches the icon's inline svg, whose DOM node is an SVGElement.
  return fixture.debugElement.query(By.css('svg')).nativeElement as SVGElement;
}

describe(Icon, () => {
  it.each(Object.values(Size))('draws 1px non-scaling lines at size %s', async (size) => {
    const svg = await render({ size });
    expect(svg.getAttribute('stroke-width')).toBe('1');

    const effects = [...svg.querySelectorAll('path, line, polyline, circle, rect')].map((element) =>
      element.getAttribute('vector-effect'),
    );

    expect(effects.length).toBeGreaterThan(0);
    expect(new Set(effects)).toStrictEqual(new Set(['non-scaling-stroke']));
  });

  it.each([
    [Size.Sm, 'size-sm'],
    [Size.Md, 'size-md'],
    [Size.Lg, 'size-lg'],
  ])('sizes %s with the %s token', async (size, expected) => {
    const svg = await render({ size });
    expect([...svg.classList]).toContain(expected);
  });

  it('fills its container instead of taking a size token when fitted', async () => {
    const svg = await render({ fitted: true });
    expect([...svg.classList]).toContain('size-full');
    expect([...svg.classList]).not.toContain('size-sm');
  });

  it('draws the shapes of a Lucide icon', async () => {
    const svg = await render({});
    expect(svg.querySelector('path')?.getAttribute('d')).toBe('M20 6 9 17l-5-5');
  });

  it('is decorative without a label', async () => {
    const svg = await render({});
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('is announced with a label', async () => {
    const svg = await render({ label: 'Saved' });
    expect(svg.getAttribute('aria-hidden')).not.toBe('true');
    expect(svg.querySelector('title')?.textContent).toBe('Saved');
  });
});
