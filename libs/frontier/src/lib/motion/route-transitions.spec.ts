import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withViewTransitions } from '@angular/router';
import type { Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BrowserHistoryTransition, frontierRouteTransitions, provideRouteTransitions } from './route-transitions';

// An empty page: the route is what is under test.
@Component({
  selector: 'fr-spec-one',
  // oxlint-disable-next-line @angular-eslint/component-max-inline-declarations
  template: '',
})
class One {}

// An empty page: the route is what is under test.
@Component({
  selector: 'fr-spec-two',
  // oxlint-disable-next-line @angular-eslint/component-max-inline-declarations
  template: '',
})
class Two {}

const routes: Routes = [
  { path: 'one', component: One },
  { path: 'two', component: Two },
  { path: 'panel', component: Two, outlet: 'detail' },
];

/** A view transition that keeps how often it was told to skip. */
class FakeTransition {
  public skipped = 0;
  public readonly updateCallbackDone: Promise<void>;
  public readonly ready: Promise<void>;
  public readonly finished: Promise<void>;

  public constructor(done: Promise<void>) {
    this.updateCallbackDone = done;
    this.ready = done;
    this.finished = done;
  }

  public skipTransition(): void {
    this.skipped += 1;
  }
}

interface Setup {
  readonly transitions: Array<FakeTransition>;
  readonly harness: RouterTestingHarness;
}

async function runUpdate(update: () => Promise<void> | void): Promise<void> {
  await update();
}

/** A `startViewTransition` that runs the update at once and keeps each transition it hands back, to see if it was skipped. */
function fakeStartViewTransition(
  transitions: Array<FakeTransition>,
): (update: () => Promise<void> | void) => FakeTransition {
  return (update) => {
    const transition = new FakeTransition(runUpdate(update));

    transitions.push(transition);

    return transition;
  };
}

const skips = (transitions: ReadonlyArray<FakeTransition>): Array<number> =>
  transitions.map((transition) => transition.skipped);

function mediaQuery(matches: boolean): MediaQueryList {
  // SAFETY: the transition options read `matches` and nothing else of the list.
  return { matches } as MediaQueryList;
}

async function setup(reducedMotion = false): Promise<Setup> {
  const transitions: Array<FakeTransition> = [];

  Object.defineProperty(document, 'startViewTransition', {
    value: fakeStartViewTransition(transitions),
    configurable: true,
  });
  Object.defineProperty(globalThis, 'matchMedia', { value: () => mediaQuery(reducedMotion), configurable: true });
  TestBed.configureTestingModule({
    providers: [
      provideLocationMocks(),
      provideRouter(routes, withViewTransitions(frontierRouteTransitions)),
      provideRouteTransitions(),
    ],
  });

  const harness = await RouterTestingHarness.create();

  // The harness never runs the initial navigation, which is what starts listening to back and forward.
  TestBed.inject(Router).setUpLocationChangeListener();

  return { transitions, harness };
}

describe(provideRouteTransitions, () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition');
    Reflect.deleteProperty(globalThis, 'matchMedia');
  });

  it('plays nothing for the first navigation', async () => {
    const { transitions, harness } = await setup();

    await harness.navigateByUrl('/one');
    expect(transitions).toHaveLength(0);
  });

  it('plays a transition for a page change', async () => {
    const { transitions, harness } = await setup();

    await harness.navigateByUrl('/one');
    await harness.navigateByUrl('/two');
    expect(skips(transitions)).toStrictEqual([0]);
  });

  it('plays a transition going back and forward', async () => {
    const { transitions, harness } = await setup();
    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);

    await harness.navigateByUrl('/one');
    await harness.navigateByUrl('/two');
    location.back();
    await vi.waitFor(() => {
      expect(router.url).toBe('/one');
    });
    location.forward();
    await vi.waitFor(() => {
      expect(router.url).toBe('/two');
    });
    expect(skips(transitions)).toStrictEqual([0, 0, 0]);
  });

  it('skips a change the viewer should see without motion', async () => {
    const { transitions, harness } = await setup(true);

    await harness.navigateByUrl('/one');
    await harness.navigateByUrl('/two');
    expect(skips(transitions)).toStrictEqual([1]);
  });

  it('skips a change that leaves the primary path alone: the query', async () => {
    const { transitions, harness } = await setup();

    await harness.navigateByUrl('/one');
    await harness.navigateByUrl('/one?filter=a');
    expect(skips(transitions)).toStrictEqual([1]);
  });

  it('skips a change that leaves the primary path alone: an auxiliary outlet', async () => {
    const { transitions, harness } = await setup();

    await harness.navigateByUrl('/one');
    await harness.navigateByUrl('/one(detail:panel)');
    expect(skips(transitions)).toStrictEqual([1]);
  });

  it('skips a gesture the browser already animated', async () => {
    const { transitions, harness } = await setup();
    const popstate = new PopStateEvent('popstate');

    await harness.navigateByUrl('/one');
    Object.defineProperty(popstate, 'hasUAVisualTransition', { value: true });
    globalThis.dispatchEvent(popstate);
    expect(TestBed.inject(BrowserHistoryTransition).consumeAnimated()).toBe(true);
    globalThis.dispatchEvent(popstate);
    await harness.navigateByUrl('/two');
    expect(skips(transitions)).toStrictEqual([1]);
  });

  it('plays the next transition once the browser-animated gesture is spent', async () => {
    const { transitions, harness } = await setup();
    const popstate = new PopStateEvent('popstate');

    await harness.navigateByUrl('/one');
    Object.defineProperty(popstate, 'hasUAVisualTransition', { value: true });
    globalThis.dispatchEvent(popstate);
    await harness.navigateByUrl('/two');
    await harness.navigateByUrl('/one');
    expect(skips(transitions)).toStrictEqual([1, 0]);
  });

  it('navigates as before without view transition support', async () => {
    const { harness } = await setup();

    Reflect.deleteProperty(document, 'startViewTransition');
    await harness.navigateByUrl('/one');
    await harness.navigateByUrl('/two');
    expect(TestBed.inject(Router).url).toBe('/two');
  });
});
