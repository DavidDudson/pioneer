import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { Natural } from '../roll-stage/roll-presentation';
import { RollToast } from './roll-toast.component';

async function render(open: boolean, natural?: Natural): Promise<HTMLElement> {
  TestBed.resetTestingModule();
  const fixture = TestBed.createComponent(RollToast);
  fixture.componentRef.setInput('open', open);
  fixture.componentRef.setInput('natural', natural);
  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

describe(RollToast, () => {
  it('keeps an empty status region while closed', async () => {
    const host = await render(false);
    expect(host.querySelector('[role="status"]')?.children).toHaveLength(0);
  });

  it('reports the pointer and focus coming onto the toast and leaving it', async () => {
    TestBed.resetTestingModule();
    const fixture = TestBed.createComponent(RollToast);
    const held: Array<boolean> = [];
    fixture.componentInstance.held.subscribe((value) => {
      held.push(value);
    });
    fixture.componentRef.setInput('open', true);
    await fixture.whenStable();
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const toast = (fixture.nativeElement as HTMLElement).querySelector('fr-toast');
    toast?.dispatchEvent(new MouseEvent('mouseenter'));
    toast?.dispatchEvent(new MouseEvent('mouseleave'));
    toast?.dispatchEvent(new FocusEvent('focusin'));
    toast?.dispatchEvent(new FocusEvent('focusout'));
    expect(held).toStrictEqual([true, false, true, false]);
  });

  it('has a plain edge for an ordinary roll', async () => {
    const host = await render(true);
    expect(host.querySelector('.border-line-strong')).not.toBeNull();
  });

  it('edges the toast gold for a natural 20 and red for a natural 1', async () => {
    const gold = await render(true, Natural.High);
    const red = await render(true, Natural.Low);

    expect(gold.querySelector('.border-celebrate.animate-pop')).not.toBeNull();
    expect(red.querySelector('.border-alarm.animate-pop')).not.toBeNull();
  });
});
