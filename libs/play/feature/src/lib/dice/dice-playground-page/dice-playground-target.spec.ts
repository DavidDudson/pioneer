import type { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';

import {
  button,
  openPlayground,
  pageText,
  pick,
  present,
  press,
  pressAll,
  textProblems,
  typeExpression,
  typeNumber,
} from './testing/playground-harness';

/** Opens the playground on `faces`, types `expression` when given and turns the target on. */
async function openTarget(faces: ReadonlyArray<number>, expression?: string): Promise<RouterTestingHarness> {
  const harness = await openPlayground(faces);

  if (expression !== undefined) {
    await typeExpression(harness, expression);
  }

  await press(harness, 'Apply to a target');

  return harness;
}

/** The picker of each kind of adjustment, in the order the page lists them. */
const KIND_PICKER = { immunity: 0, weakness: 1, resistance: 2 } as const;

/** Picks `damageType` for `kind` and presses its add button. */
async function addTo(harness: RouterTestingHarness, kind: keyof typeof KIND_PICKER, damageType: string): Promise<void> {
  pick(harness, KIND_PICKER[kind], damageType);
  await press(harness, `Add ${kind}`);
}

/** Presses the button labelled `label` in the page's own element, as the remove buttons are. */
async function remove(harness: RouterTestingHarness, label: string): Promise<void> {
  present(harness.routeNativeElement?.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)).click();
  await harness.fixture.whenStable();
}

describe('DicePlaygroundPage with a target', () => {
  it('applies damage to a target with immunity, weakness and resistance and explains each', async () => {
    const harness = await openTarget([6, 4, 3], '1d8[slashing]+1d6[fire]+1d4[cold]');
    await addTo(harness, 'immunity', 'fire');
    await addTo(harness, 'weakness', 'cold');
    pick(harness, 2, 'physical');
    await typeNumber(harness, 1, '3');
    await press(harness, 'Add resistance');
    await press(harness, 'Roll');

    const wanted = [
      'Damage taken: 11',
      'Resistance 3 to physical: 3 prevented.',
      'Immune to fire: 4 ignored.',
      'Weakness 5 to cold: 5 more.',
      '6 dealt, 3 taken',
    ];

    expect(textProblems(harness, wanted)).toStrictEqual([]);
  });

  it.each([
    {
      name: 'doubles a critical, persistent included, and shows persistent damage apart',
      faces: [3, 4, 2],
      expression: '2d6[piercing]+1d6[persistent,bleed]',
      presses: ['Critical hit', 'Roll'],
      wanted: ['Damage taken: 14', 'Critical hit: 7 doubled to 14.', 'Persistent damage: 4 at the end of each turn'],
    },
    {
      name: 'labels untagged damage as untyped',
      faces: [3, 3],
      expression: '2d6+4',
      presses: ['Roll'],
      wanted: ['Untyped', 'Damage taken: 10'],
    },
  ])('$name', async ({ faces, expression, presses, wanted }) => {
    const harness = await openTarget(faces, expression);
    await pressAll(harness, presses);

    expect(textProblems(harness, wanted)).toStrictEqual([]);
  });

  it('removes an immunity so the type is taken again', async () => {
    const harness = await openTarget([4], '1d6[fire]');
    await addTo(harness, 'immunity', 'fire');
    await remove(harness, 'Remove immunity to Fire');
    await press(harness, 'Roll');

    expect(pageText(harness)).toContain('Damage taken: 4');
  });

  it('replaces a weakness to the same type instead of adding a second', async () => {
    const harness = await openTarget([2], '1d4[cold]');
    await addTo(harness, 'weakness', 'cold');
    pick(harness, 1, 'cold');
    await typeNumber(harness, 0, '10');
    await press(harness, 'Add weakness');
    await press(harness, 'Roll');

    expect(textProblems(harness, ['Damage taken: 12'], ['Cold 5'])).toStrictEqual([]);
  });

  it.each(['0', '100', ''])('does not add a weakness with the value box holding “%s”', async (entry) => {
    const harness = await openTarget([2]);
    pick(harness, 1, 'cold');
    await typeNumber(harness, 0, entry);

    expect(pageText(harness)).toContain('Enter a value from 1 to 99.');
    expect(button(harness, 'Add weakness').disabled).toBe(true);

    const root = present(harness.routeNativeElement);
    const valueInput = present(root.querySelectorAll<HTMLInputElement>('input[type="number"]')[0]);
    valueInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await harness.fixture.whenStable();
    expect(root.querySelector('button[aria-label^="Remove weakness"]')).toBeNull();
  });

  it('removes a resistance so the full damage is taken again', async () => {
    const harness = await openTarget([6], '1d8[slashing]');
    await addTo(harness, 'resistance', 'physical');
    await remove(harness, 'Remove resistance Physical 5');
    await press(harness, 'Roll');

    expect(pageText(harness)).toContain('Damage taken: 6');
  });

  it('lists an immunity added twice only once', async () => {
    const harness = await openTarget([4]);
    await addTo(harness, 'immunity', 'fire');
    await addTo(harness, 'immunity', 'fire');

    const removes = harness.routeNativeElement?.querySelectorAll('button[aria-label="Remove immunity to Fire"]');
    expect(removes?.length).toBe(1);
  });

  it('applies a weakness to area damage only when the roll is from an area effect', async () => {
    const harness = await openTarget([3, 4, 3, 4], '2d6[fire]');
    await addTo(harness, 'weakness', 'area-damage');
    await press(harness, 'Roll');
    expect(pageText(harness)).not.toMatch(/Weakness \d+ to/u);

    await press(harness, 'Area effect');
    await press(harness, 'Roll');
    expect(pageText(harness)).toMatch(/Weakness \d+ to/u);
  });

  it('only offers a critical hit with a target', async () => {
    const harness = await openPlayground([2]);
    expect(button(harness, 'Critical hit').disabled).toBe(true);
    await press(harness, 'Apply to a target');
    expect(button(harness, 'Critical hit').disabled).toBe(false);
    expect(button(harness, 'Area effect').disabled).toBe(false);
  });
});
