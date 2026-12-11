import { TestBed } from '@angular/core/testing';
import { DamageTone } from '@pioneer/frontier';
import { RollTotal } from '@pioneer/rules/dice';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DICE_ROLLER_FACTORY } from './dice-roller';
import type { DiceRoller, DiceRollerFactory } from './dice-roller';
import { Natural } from './roll-presentation';
import type { RollPresentation } from './roll-presentation';
import { DICE_LINGER, NATURAL_TOAST_DURATION, RollPresenter, TOAST_DURATION } from './roll-presenter';

const surface = document.createElement('div');
const NOTHING = (): void => undefined;

function rollOf(id: number, groups: RollPresentation['groups']): RollPresentation {
  return {
    id,
    label: 'Fireball',
    total: RollTotal.parse(21),
    lines: [{ total: 21, tone: DamageTone.Fire, typeKey: 'roll.damageType.fire' }],
    groups,
  };
}

const DICE = [{ notation: '6d6@3,4,3,4,3,4', tone: DamageTone.Fire }] as const;

interface Stage {
  readonly presenter: RollPresenter;
  readonly thrown: Array<string>;
  readonly naturals: Array<string | undefined>;
  readonly disposed: Array<number>;
  readonly finish: () => void;
}

/** A presenter whose dice wait until `finish()`, recording what was thrown and how many rollers were disposed. */
function stage(options: { readonly load?: Promise<never> } = {}): Stage {
  const thrown: Array<string> = [];
  const naturals: Array<string | undefined> = [];
  const disposed: Array<number> = [];
  let release = NOTHING;

  const factory: DiceRollerFactory = async () => {
    if (options.load !== undefined) {
      await options.load;
    }

    const roller: DiceRoller = {
      roll: async (groups, natural) => {
        naturals.push(natural);
        thrown.push(...groups.map(({ notation }) => notation));
        await new Promise<void>((resolve) => {
          release = resolve;
        });
      },
      dispose: () => {
        disposed.push(disposed.length);
      },
    };

    return roller;
  };

  TestBed.configureTestingModule({ providers: [{ provide: DICE_ROLLER_FACTORY, useValue: factory }] });

  return {
    presenter: TestBed.inject(RollPresenter),
    thrown,
    naturals,
    disposed,
    finish: () => {
      release();
    },
  };
}

function reduceMotion(reduce: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce, media: query }));
}

interface Shown extends Stage {
  readonly roll: RollPresentation;
}

interface Throwing extends Shown {
  readonly playing: Promise<void>;
}

/** A presenter showing `roll` (a fireball with dice unless given), the dice not yet thrown. */
function shown(roll: RollPresentation = rollOf(1, DICE)): Shown {
  const built = stage();
  built.presenter.present(roll);

  return { ...built, roll };
}

/** A presenter whose dice for `roll` are thrown and waiting for `finish()`. */
async function throwing(roll: RollPresentation = rollOf(1, DICE)): Promise<Throwing> {
  const built = shown(roll);
  const playing = built.presenter.play(surface, roll);
  await vi.advanceTimersByTimeAsync(0);

  return { ...built, playing };
}

/** A presenter whose dice for `roll` have settled. */
async function settled(roll: RollPresentation = rollOf(1, DICE)): Promise<Throwing> {
  const built = await throwing(roll);
  built.finish();
  await built.playing;

  return built;
}

describe(RollPresenter, () => {
  beforeEach(() => {
    vi.useFakeTimers();
    reduceMotion(false);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('throws the dice first and shows the toast only once they settle', async () => {
    const { presenter, roll, thrown, finish, playing } = await throwing();
    expect(presenter.throwing()).toBe(roll);
    expect(thrown).toStrictEqual(['6d6@3,4,3,4,3,4']);
    expect(presenter.toast()).toBeUndefined();
    finish();
    await playing;
    expect(presenter.toast()).toBe(roll);
  });

  it('removes the dice a moment after they settle, and the toast after its time', async () => {
    const { presenter, roll, disposed } = await settled();
    expect(presenter.throwing()).toBe(roll);
    await vi.advanceTimersByTimeAsync(DICE_LINGER);
    expect(presenter.throwing()).toBeUndefined();
    expect(disposed).toHaveLength(1);
    expect(presenter.toast()).toBe(roll);
    await vi.advanceTimersByTimeAsync(TOAST_DURATION);
    expect(presenter.toast()).toBeUndefined();
  });

  it('replaces a roll in flight: the first never shows its toast and its dice are cleared', async () => {
    const { presenter, finish, disposed, playing } = await throwing();
    const second = rollOf(2, DICE);
    presenter.present(second);
    expect(disposed).toHaveLength(1);
    finish();
    await playing;
    expect(presenter.toast()).toBeUndefined();
    expect(presenter.throwing()).toBe(second);
  });

  it('keeps the toast up while held, and puts it away once let go', async () => {
    reduceMotion(true);
    const { presenter, roll } = shown();
    presenter.hold(true);
    await vi.advanceTimersByTimeAsync(TOAST_DURATION);
    expect(presenter.toast()).toBe(roll);
    presenter.hold(false);
    expect(presenter.toast()).toBeUndefined();
  });

  it('keeps a toast that was held and let go before its time running to its time', async () => {
    reduceMotion(true);
    const { presenter, roll } = shown();
    presenter.hold(true);
    presenter.hold(false);
    expect(presenter.toast()).toBe(roll);
    await vi.advanceTimersByTimeAsync(TOAST_DURATION);
    expect(presenter.toast()).toBeUndefined();
  });

  it('closes the toast when dismissed', () => {
    reduceMotion(true);
    const { presenter } = shown();
    presenter.dismiss();
    expect(presenter.toast()).toBeUndefined();
  });

  it('shows the toast at once, with no overlay, under reduced motion', () => {
    reduceMotion(true);
    const { presenter, roll, thrown } = shown();
    expect(presenter.throwing()).toBeUndefined();
    expect(presenter.toast()).toBe(roll);
    expect(thrown).toStrictEqual([]);
  });

  it('shows the toast at once for a roll with no dice to throw', () => {
    const { presenter, roll } = shown(rollOf(1, []));
    expect(presenter.throwing()).toBeUndefined();
    expect(presenter.toast()).toBe(roll);
  });

  it('still shows the result when the dice library fails to load', async () => {
    const { presenter } = stage({ load: Promise.reject(new Error('offline')) });
    const roll = rollOf(1, DICE);
    presenter.present(roll);
    await presenter.play(surface, roll);
    expect(presenter.toast()).toBe(roll);
  });

  describe('a natural die', () => {
    const twenty: RollPresentation = { ...rollOf(1, DICE), natural: Natural.High };

    it('tells the dice which natural it was, and flashes only once they settle', async () => {
      const { presenter, naturals, finish, playing } = await throwing(twenty);
      expect(naturals).toStrictEqual([Natural.High]);
      expect(presenter.burst()).toBeUndefined();
      finish();
      await playing;
      expect(presenter.burst()).toBe(Natural.High);
    });

    it('ends the flash with the dice', async () => {
      const { presenter } = await settled(twenty);
      await vi.advanceTimersByTimeAsync(DICE_LINGER);
      expect(presenter.burst()).toBeUndefined();
    });

    it('keeps the toast longer than a plain result', async () => {
      const { presenter } = await settled(twenty);
      await vi.advanceTimersByTimeAsync(TOAST_DURATION);
      expect(presenter.toast()).toBe(twenty);
      await vi.advanceTimersByTimeAsync(NATURAL_TOAST_DURATION - TOAST_DURATION);
      expect(presenter.toast()).toBeUndefined();
    });

    it('skips the flash when motion is reduced, and still shows the toast', () => {
      reduceMotion(true);
      const { presenter } = shown(twenty);
      expect(presenter.burst()).toBeUndefined();
      expect(presenter.toast()).toBe(twenty);
    });
  });
});
