import type { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';

import {
  button,
  openAndPress,
  openPlayground,
  pageText,
  present,
  press,
  rollButton,
  textProblems,
  typeDc,
  typeExpression,
} from './testing/playground-harness';

describe('DicePlaygroundPage', () => {
  it('rolls an expression and shows every die behind the total', async () => {
    const harness = await openPlayground([4, 1, 6, 4]);
    await typeExpression(harness, '4d6kh3[fire]+2');
    rollButton(harness).click();
    await harness.fixture.whenStable();

    // Text from the route's `play` scope, loaded with the page's code.
    expect(textProblems(harness, ['Total 16', '4d6kh3[fire]+2', '1 dropped', 'Fire'])).toStrictEqual([]);
  });

  it('explains a mistake with text from the dice scope and does not roll', async () => {
    const harness = await openPlayground([20]);
    await typeExpression(harness, '1d20+x');

    const problems = textProblems(harness, [
      '“x” at position 6 is not part of a dice expression.',
      'No rolls yet.',
      'Enter an expression and roll; results show here.',
    ]);

    expect(problems).toStrictEqual([]);
    expect(rollButton(harness).disabled).toBe(true);
  });

  it('rolls twice with fortune, keeps the higher and marks the other discarded', async () => {
    const harness = await openAndPress([5, 14], ['Fortune']);
    expect(button(harness, 'Fortune').getAttribute('aria-pressed')).toBe('true');
    await press(harness, 'Roll');

    const wanted = [
      'Total 21',
      'Fortune: rolled twice and kept the higher.',
      'Roll 1: 12, discarded',
      'Roll 2: 21, kept',
    ];

    expect(textProblems(harness, wanted)).toStrictEqual([]);
  });

  it.each([
    {
      name: 'keeps the lower with misfortune',
      toggles: ['Misfortune'],
      wanted: ['Total 12', 'Roll 1: 12, kept', 'Roll 2: 21, discarded'],
      unwanted: [],
    },
    {
      name: 'rolls once when fortune and misfortune cancel',
      toggles: ['Fortune', 'Misfortune'],
      wanted: ['Total 12', 'Fortune and misfortune cancel out: rolled once.'],
      unwanted: ['Roll 1'],
    },
    {
      name: 'switches fortune back off and rolls once again',
      toggles: ['Fortune', 'Fortune'],
      wanted: ['Total 12'],
      unwanted: ['Roll 1'],
    },
  ])('$name', async ({ toggles, wanted, unwanted }) => {
    const harness = await openAndPress([5, 14], [...toggles, 'Roll']);

    expect(textProblems(harness, wanted, unwanted)).toStrictEqual([]);
  });

  it('shows the degree of success against a DC and every step to it', async () => {
    const harness = await openAndPress([20], ['Against a DC']);
    expect(button(harness, 'Against a DC').getAttribute('aria-pressed')).toBe('true');
    await typeDc(harness, '30');
    await press(harness, 'Roll');

    const wanted = ['Total 27', '27 misses DC 30.', 'Natural 20: one degree better.', 'Success'];

    expect(textProblems(harness, wanted)).toStrictEqual([]);
  });

  it('compares the kept roll when fortune rolls twice', async () => {
    const harness = await openAndPress([1, 14], ['Fortune', 'Against a DC', 'Roll']);

    expect(textProblems(harness, ['21 meets or exceeds DC 20.'], ['Natural 1'])).toStrictEqual([]);
  });

  it('rolls on Enter in the DC box', async () => {
    const harness = await openAndPress([12], ['Against a DC']);
    await pressEnterInDc(harness);

    expect(pageText(harness)).toContain('19 misses DC 20.');
  });

  it.each(['-3', '100', ''])('does not roll with the DC box holding “%s”', async (entry) => {
    const harness = await openAndPress([20], ['Against a DC']);
    await typeDc(harness, entry);

    expect(pageText(harness)).toContain('Enter a DC from 0 to 99.');
    expect(rollButton(harness).disabled).toBe(true);

    await pressEnterInDc(harness);
    expect(pageText(harness)).toContain('No rolls yet.');
  });
});

/** Presses Enter in the DC box, as a player does to roll. */
async function pressEnterInDc(harness: RouterTestingHarness): Promise<void> {
  const dcInput = present(harness.routeNativeElement?.querySelector<HTMLInputElement>('input[type="number"]'));
  dcInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await harness.fixture.whenStable();
}
