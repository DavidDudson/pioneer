import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { CampaignId } from '@pioneer/campaign/domain';
import { describe, expect, it } from 'vitest';

import { CampaignNameCell } from './campaign-name-cell.component';

const id = '6b1f0c2e-8d4a-4e7b-9c3f-1a2b3c4d5e6f';

describe('the campaign name cell', () => {
  it('shows the name as a link to the campaign', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CampaignNameCell);
    fixture.componentRef.setInput('entity', { id: CampaignId.parse(id), name: 'Kingmaker' });
    fixture.detectChanges();

    const link = fixture.debugElement.query(By.css('a'));
    // SAFETY: the query matched an anchor.
    const anchor = link.nativeElement as HTMLAnchorElement;

    expect(anchor.textContent.trim()).toBe('Kingmaker');
    expect(anchor.getAttribute('href')).toContain(id);
  });
});
