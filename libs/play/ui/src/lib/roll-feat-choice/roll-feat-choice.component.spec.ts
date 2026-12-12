import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import type { RollToggleChange, RollToggleView } from '../roll-toggles/roll-toggles.component';
import { providePlayUiI18nTesting } from '../testing/provide-play-ui-testing';
import { RollFeatChoice } from './roll-feat-choice.component';

const CONSECRATE: RollToggleView = { id: 'consecrate-spell', text: 'Consecrate Spell', on: true };
const REACH: RollToggleView = { id: 'reach-spell', text: 'Reach Spell', on: false };

async function render(options: ReadonlyArray<RollToggleView>): Promise<ComponentFixture<RollFeatChoice>> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [providePlayUiI18nTesting()] });
  const fixture = TestBed.createComponent(RollFeatChoice);
  fixture.componentRef.setInput('heading', 'Spellshapes');
  fixture.componentRef.setInput('options', options);
  await fixture.whenStable();

  return fixture;
}

function hostOf(fixture: ComponentFixture<RollFeatChoice>): HTMLElement {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

function buttonNamed(host: HTMLElement, text: string): HTMLButtonElement {
  const button = [...host.querySelectorAll('button')].find((candidate) => candidate.textContent.includes(text));

  if (button === undefined) {
    throw new Error(`Expected a button named ${text}`);
  }

  return button;
}

describe(RollFeatChoice, () => {
  it('lists the options under the heading, pressed when on', async () => {
    const host = hostOf(await render([CONSECRATE, REACH]));

    expect(host.textContent).toContain('Spellshapes');
    expect(buttonNamed(host, CONSECRATE.text).getAttribute('aria-pressed')).toBe('true');
    expect(buttonNamed(host, REACH.text).getAttribute('aria-pressed')).toBe('false');
  });

  it('shows nothing without options', async () => {
    expect(hostOf(await render([])).textContent.trim()).toBe('');
  });

  it('says which option was flipped, and to what', async () => {
    const fixture = await render([CONSECRATE, REACH]);
    const changes: Array<RollToggleChange> = [];
    fixture.componentInstance.chosen.subscribe((change) => {
      changes.push(change);
    });

    buttonNamed(hostOf(fixture), REACH.text).click();

    expect(changes).toStrictEqual([{ id: 'reach-spell', on: true }]);
  });
});
