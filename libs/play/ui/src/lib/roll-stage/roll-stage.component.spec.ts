import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { DamageTone } from '@pioneer/frontier';
import { RollTotal } from '@pioneer/rules/dice';
import { DegreeOfSuccess, InlineKind, Selector } from '@pioneer/rules/sdk';
import type { CheckNode } from '@pioneer/rules/sdk';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { providePlayUiI18nTesting } from '../testing/provide-play-ui-testing';
import { DICE_ROLLER_FACTORY } from './dice-roller';
import type { DiceRollerFactory } from './dice-roller';
import { RollLogLauncher } from './roll-log-launcher';
import { Natural, withDegree } from './roll-presentation';
import type { RollPresentation } from './roll-presentation';
import { RollPresenter } from './roll-presenter';
import { RollStage } from './roll-stage.component';

const FIREBALL: RollPresentation = {
  id: 1,
  label: 'Fireball',
  total: RollTotal.parse(21),
  lines: [{ total: 21, tone: DamageTone.Fire, typeKey: 'roll.damageType.fire' }],
  groups: [{ notation: '6d6@3,4,3,4,3,4', tone: DamageTone.Fire }],
};

/** Fireball's damage after a basic save halved it. */
const SAVED_LINE = { total: 10, unadjusted: 21, tone: DamageTone.Fire, typeKey: 'roll.damageType.fire' };

const LONGSWORD: RollPresentation = {
  id: 3,
  label: 'Longsword',
  total: RollTotal.parse(35),
  lines: [
    { total: 25, tone: DamageTone.Physical, typeKey: 'roll.damageType.slashing' },
    { total: 10, tone: DamageTone.Fire, typeKey: 'roll.damageType.fire' },
  ],
  groups: [],
};

const BASIC_REFLEX: CheckNode = { type: InlineKind.Check, statistic: Selector.parse('save:reflex'), basic: true };

const PERCEPTION: RollPresentation = {
  id: 2,
  label: 'Perception',
  total: RollTotal.parse(16),
  lines: [{ total: 16, tone: undefined, typeKey: undefined }],
  groups: [],
};

/** The real presenter, noting every hold the toast asked for. */
@Injectable()
class RecordingPresenter extends RollPresenter {
  public readonly holds: Array<boolean> = [];

  public override hold(held: boolean): void {
    this.holds.push(held);
    super.hold(held);
  }
}

/** A roll log that counts how often it was opened. */
class RecordingLog {
  public opened = 0;

  public readonly open = (): void => {
    this.opened += 1;
  };
}

interface Rendered {
  readonly fixture: ComponentFixture<RollStage>;
  readonly presenter: RecordingPresenter;
  readonly surfaces: Array<HTMLElement>;
}

async function render(): Promise<Rendered> {
  const surfaces: Array<HTMLElement> = [];

  const factory: DiceRollerFactory = async (surface) => {
    surfaces.push(surface);

    return { roll: async () => Promise.withResolvers<undefined>().promise, dispose: () => undefined };
  };

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      providePlayUiI18nTesting(),
      { provide: DICE_ROLLER_FACTORY, useValue: factory },
      { provide: RollPresenter, useClass: RecordingPresenter },
    ],
  });
  const fixture = TestBed.createComponent(RollStage);
  await fixture.whenStable();

  // SAFETY: RollPresenter is provided with useClass RecordingPresenter just above, so the injected instance is one.
  return { fixture, presenter: TestBed.inject(RollPresenter) as RecordingPresenter, surfaces };
}

/** Renders with motion reduced, presents `roll` and returns the toast's status region. */
interface Toast extends Rendered {
  readonly status: Element | null;
}

async function toastFor(roll: RollPresentation): Promise<Toast> {
  reduceMotion(true);
  const rendered = await render();
  rendered.presenter.present(roll);
  await rendered.fixture.whenStable();

  return { ...rendered, status: hostOf(rendered.fixture).querySelector('[role="status"]') };
}

function hostOf(fixture: ComponentFixture<RollStage>): HTMLElement {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

function reduceMotion(reduce: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce, media: query }));
}

describe(RollStage, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps an empty status region and no overlay while nothing is rolled', async () => {
    reduceMotion(false);
    const { fixture } = await render();
    const host = hostOf(fixture);
    expect(host.querySelector('[role="status"]')?.textContent.trim()).toBe('');
    expect(host.querySelector('fr-screen-overlay')).toBeNull();
  });

  it('names the result in the toast: the total, the roll and the damage type, coloured by that type', async () => {
    const { status } = await toastFor(FIREBALL);
    expect(status?.textContent).toContain('21');
    expect(status?.textContent).toContain('Fireball');
    expect(status?.textContent).toContain('Fire');
    expect(status?.querySelector('.text-damage-fire')?.textContent.trim()).toBe('21');
  });

  it('offers no roll log button while no log is on the page', async () => {
    reduceMotion(true);
    const { fixture, presenter } = await render();
    presenter.present(PERCEPTION);
    await fixture.whenStable();
    expect(hostOf(fixture).querySelector('[role="status"] button')).toBeNull();
  });

  it('opens the roll log from its toast button and puts the toast away', async () => {
    reduceMotion(true);
    const { fixture, presenter } = await render();
    const log = new RecordingLog();
    TestBed.inject(RollLogLauncher).register(log.open);
    presenter.present(PERCEPTION);
    await fixture.whenStable();
    const button = hostOf(fixture).querySelector<HTMLButtonElement>('[role="status"] button');
    expect(button?.textContent.trim()).toBe('Roll log');
    button?.click();
    await fixture.whenStable();
    expect(log.opened).toBe(1);
    expect(presenter.toast()).toBeUndefined();
  });

  it('holds the toast while its button has the pointer or focus', async () => {
    reduceMotion(true);
    const { fixture, presenter } = await render();
    TestBed.inject(RollLogLauncher).register(new RecordingLog().open);
    presenter.present(PERCEPTION);
    await fixture.whenStable();
    const button = hostOf(fixture).querySelector<HTMLButtonElement>('[role="status"] button');
    // Mouseenter does not bubble, so it goes to the toast the button sits in.
    button?.closest('fr-toast')?.dispatchEvent(new MouseEvent('mouseenter'));
    expect(presenter.holds).toStrictEqual([true]);
    button?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(presenter.holds).toStrictEqual([true, true]);
    button?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(presenter.holds).toStrictEqual([true, true, false]);
  });

  it('names the degree a check reached and what it does in the toast', async () => {
    const { status } = await toastFor(withDegree(PERCEPTION, DegreeOfSuccess.Success, BASIC_REFLEX));
    expect(status?.textContent).toContain('Success');
    expect(status?.textContent).toContain('Takes half damage');
  });

  it('shows the dice total beside what a basic save left of it', async () => {
    const { status } = await toastFor({ ...FIREBALL, lines: [SAVED_LINE] });
    expect(status?.textContent).toContain('10');
    expect(status?.textContent).toContain('of 21');
  });

  it('names a natural 20 and a natural 1 in the toast apart from the degree, and edges the toast', async () => {
    const { status, fixture, presenter } = await toastFor({
      ...withDegree(PERCEPTION, DegreeOfSuccess.Failure),
      natural: Natural.High,
    });

    expect(status?.textContent).toContain('Natural 20!');
    expect(status?.textContent).toContain('Failure');
    expect(status?.querySelector('.border-celebrate')).not.toBeNull();
    presenter.present({ ...PERCEPTION, natural: Natural.Low });
    await fixture.whenStable();
    expect(status?.textContent).toContain('Natural 1!');
    expect(status?.querySelector('.border-alarm')).not.toBeNull();
  });

  it('names no degree for a roll that was not against a DC', async () => {
    reduceMotion(true);
    const { fixture, presenter } = await render();
    presenter.present(PERCEPTION);
    await fixture.whenStable();
    expect(hostOf(fixture).querySelector('[role="status"]')?.textContent).not.toContain('Takes');
  });

  it('shows one toast row per damage type, each in its own colour', async () => {
    const { status } = await toastFor(LONGSWORD);
    expect(status?.querySelector('.text-damage-physical')?.textContent.trim()).toBe('25');
    expect(status?.querySelector('.text-damage-fire')?.textContent.trim()).toBe('10');
    expect(status?.textContent).toContain('Slashing');
    expect(status?.textContent).toContain('Fire');
  });

  it('shows an untyped roll in the default colour with no type name', async () => {
    const { status } = await toastFor(PERCEPTION);
    expect(status?.textContent).toContain('16');
    expect(status?.querySelector('[class*="text-damage-"]')).toBeNull();
  });

  it('puts the dice on an overlay while they roll, and shows no toast until they settle', async () => {
    reduceMotion(false);
    const { fixture, presenter, surfaces } = await render();
    presenter.present(FIREBALL);
    await fixture.whenStable();
    const host = hostOf(fixture);
    expect(host.querySelector('fr-screen-overlay')).not.toBeNull();
    expect(surfaces).toHaveLength(1);
    expect(host.querySelector('fr-screen-overlay > div')).toBe(surfaces[0]);
    expect(host.querySelector('[role="status"]')?.textContent.trim()).toBe('');
  });
});
