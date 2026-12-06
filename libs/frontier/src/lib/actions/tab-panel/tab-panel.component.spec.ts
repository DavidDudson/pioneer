import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { LazyTabsHost } from '../../testing/lazy-tabs-host';
import { TabPanel } from './tab-panel.component';

describe(`${TabPanel.name} body`, () => {
  it('builds the chosen tab only, then the other when it is chosen, and keeps both', async () => {
    const fixture = TestBed.createComponent(LazyTabsHost);
    await fixture.whenStable();
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('#first-body')).not.toBeNull();
    expect(host.querySelector('#second-body')).toBeNull();
    // A panel with no template builds its projected content at once.
    expect(host.querySelector('#plain-body')).not.toBeNull();
    fixture.componentInstance.chosen.set('second');
    await fixture.whenStable();
    expect(host.querySelector('#second-body')).not.toBeNull();

    fixture.componentInstance.chosen.set('first');
    await fixture.whenStable();
    expect(host.querySelector('#second-body')).not.toBeNull();
  });
});
