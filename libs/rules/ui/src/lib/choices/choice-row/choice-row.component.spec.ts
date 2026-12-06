import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { message } from '@pioneer/shared/kernel';
import type { MessageDescriptor } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { elfChoice, REPLACED_CHOICE } from '../../testing/choices-fixtures';
import { provideRulesUiI18nTesting } from '../../testing/provide-rich-text-testing';
import type { ChoiceLine, ChoiceReplacement } from '../choice-line';
import { ChoicesMessage } from '../choices-messages';
import { ChoiceRow } from './choice-row.component';

interface Render {
  readonly fixture: ComponentFixture<ChoiceRow>;
  readonly host: HTMLElement;
}

interface RowInputs {
  readonly lockable?: boolean;
  readonly locked?: boolean;
  readonly problem?: MessageDescriptor;
}

async function render(line: ChoiceLine, inputs: RowInputs = {}): Promise<Render> {
  TestBed.resetTestingModule();

  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting()] });
  const fixture: ComponentFixture<ChoiceRow> = TestBed.createComponent(ChoiceRow);

  fixture.componentRef.setInput('line', line);
  fixture.componentRef.setInput('lockable', inputs.lockable ?? false);
  fixture.componentRef.setInput('locked', inputs.locked ?? false);
  fixture.componentRef.setInput('problem', inputs.problem);
  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

/** The row as its texts: label, pick, badge, then the reason when there is one. */
function texts(host: HTMLElement): Array<string> {
  return [...host.querySelectorAll('fr-text, fr-badge')].map((part) => part.textContent.trim());
}

describe(ChoiceRow, () => {
  it('shows its pick and a badge naming its state', async () => {
    const chosen = await render(elfChoice(0));
    expect(texts(chosen.host)).toStrictEqual(['Ancestry', 'Elf', 'Chosen']);
    const open = await render(elfChoice(1));
    expect(texts(open.host)).toStrictEqual(['Background', 'Not chosen']);
  });

  it('names a planned choice by its level', async () => {
    const { host } = await render(elfChoice(3));
    expect(texts(host)).toStrictEqual(['Level 5 boost', 'Strength', 'Planned for level 5']);
  });

  it('flags an invalid choice with its reason, at its level when it is planned', async () => {
    const planned = await render(elfChoice(4));
    expect(texts(planned.host)).toStrictEqual([
      'Level 5 boost',
      'Strength',
      'Needs a new choice at level 5',
      'A boost given with this one already raises that attribute, so it counts for nothing. Choose another.',
    ]);
    const invalid = await render(elfChoice(5));
    expect(texts(invalid.host)).toStrictEqual([
      'Elf: Skill',
      'Stealth',
      'Needs a new choice',
      'This choice no longer offers that option, so it counts for nothing. Choose another.',
    ]);
  });

  it('keeps a pick for a choice the character no longer has, marked as kept', async () => {
    const { host } = await render(elfChoice(6));
    expect(texts(host)).toStrictEqual(['A choice the character no longer has', 'Cavern', 'Kept, not on the character']);
  });

  it('offers no keep toggle unless lockable', async () => {
    const { host } = await render(elfChoice(0));
    expect(host.querySelectorAll('fr-toggle-button')).toHaveLength(0);
  });

  it('offers no keep toggle on a choice that is not chosen', async () => {
    const { host } = await render(elfChoice(1), { lockable: true });
    expect(host.querySelectorAll('fr-toggle-button')).toHaveLength(0);
  });

  it('names the keep toggle by its choice and shows it pressed when kept', async () => {
    const { host } = await render(elfChoice(0), { lockable: true, locked: true });
    const button = host.querySelector<HTMLButtonElement>('fr-toggle-button button');
    expect(button?.getAttribute('aria-label')).toBe('Keep Ancestry when re-rolling');
    expect(button?.getAttribute('aria-pressed')).toBe('true');
  });

  it('reports a press on the keep toggle', async () => {
    const { fixture, host } = await render(elfChoice(0), { lockable: true, locked: true });
    const changes: Array<boolean> = [];
    fixture.componentInstance.lockChange.subscribe((locked) => {
      changes.push(locked);
    });
    host.querySelector<HTMLButtonElement>('fr-toggle-button button')?.click();
    expect(changes).toStrictEqual([false]);
  });

  it('shows why the choice could not be kept beneath it', async () => {
    const { host } = await render(elfChoice(0), {
      lockable: true,
      problem: message(ChoicesMessage.Keep, { choice: 'the ancestry' }),
    });

    expect(host.textContent).toContain('Keep the ancestry when re-rolling');
  });

  it('marks a replaced legacy pick with a small mark named by the pick, closed until it is pressed', async () => {
    const { host } = await render(REPLACED_CHOICE);
    const mark = host.querySelector<HTMLButtonElement>('fr-toggle-button button');
    expect(mark?.getAttribute('aria-label')).toBe('Old Charge has a newer version');
    expect(mark?.getAttribute('aria-pressed')).toBe('false');
    expect(host.textContent).not.toContain('Replace with Charge');
  });

  it('explains the replacement when the mark is open, and reports a press on it', async () => {
    const { fixture, host } = await render(REPLACED_CHOICE);
    const replaced: Array<ChoiceReplacement> = [];
    fixture.componentInstance.replace.subscribe((replacement) => {
      replaced.push(replacement);
    });
    host.querySelector<HTMLButtonElement>('fr-toggle-button button')?.click();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(host.textContent).toContain('Old Charge is legacy content. Charge replaces it.');
    [...host.querySelectorAll<HTMLButtonElement>('fr-button button')]
      .find((button) => button.textContent.includes('Replace with Charge'))
      ?.click();
    expect(replaced).toStrictEqual([{ id: 'charge-id', name: 'Charge' }]);
  });
});
