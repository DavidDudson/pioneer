import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { form, required } from '@angular/forms/signals';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AsyncStatus } from '../../async/async-action';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { AsyncForm } from './async-form.component';

interface Model {
  readonly name: string;
}

/** An action that keeps the values it ran with. */
class FakeAction {
  public readonly runs: Array<Model> = [];

  public readonly run = async (value: Model): Promise<undefined> => {
    this.runs.push(value);

    return undefined;
  };
}

async function render(
  name: string,
  action: (value: Model) => Promise<undefined>,
): Promise<ComponentFixture<AsyncForm<Model, undefined>>> {
  TestBed.configureTestingModule({
    providers: [provideTanStackQuery(new QueryClient()), ...provideFrontierI18nTesting()],
  });

  const tree = TestBed.runInInjectionContext(() =>
    form(signal<Model>({ name }), (path) => {
      required(path.name);
    }),
  );

  const fixture = TestBed.createComponent<AsyncForm<Model, undefined>>(AsyncForm);
  fixture.componentRef.setInput('form', tree);
  fixture.componentRef.setInput('action', action);
  fixture.componentRef.setInput('describeError', () => 'Could not create');
  TestBed.tick();

  return fixture;
}

/** One entry for every time the form said it succeeded. */
function succeededOf(fixture: ComponentFixture<AsyncForm<Model, undefined>>): Array<true> {
  const succeeded: Array<true> = [];
  fixture.componentInstance.succeeded.subscribe(() => {
    succeeded.push(true);
  });

  return succeeded;
}

async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
  TestBed.tick();
}

describe(AsyncForm, () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not run the action for an invalid form, and shows no success', async () => {
    const action = new FakeAction();
    const fixture = await render('', action.run);
    const succeeded = succeededOf(fixture);

    fixture.componentInstance.submission.run();
    await settle();

    expect(action.runs).toStrictEqual([]);
    expect(succeeded).toHaveLength(0);
    expect(fixture.componentInstance.submission.status()).toBe(AsyncStatus.Idle);
  });

  it('runs the action with the model value when valid, then succeeds', async () => {
    const action = new FakeAction();
    const fixture = await render('Valeros', action.run);
    const succeeded = succeededOf(fixture);

    fixture.componentInstance.submission.run();
    await settle();

    expect(action.runs).toStrictEqual([{ name: 'Valeros' }]);
    expect(succeeded).toHaveLength(1);
    expect(fixture.componentInstance.submission.status()).toBe(AsyncStatus.Success);
  });

  it.each([
    { disabled: false, runs: 1 },
    { disabled: true, runs: 0 },
  ])('Mod+Enter submits through the submit button, unless it is disabled ($disabled)', async ({ disabled, runs }) => {
    const action = new FakeAction();
    const fixture = await render('Valeros', action.run);
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const element = (fixture.nativeElement as HTMLElement).querySelector('form');
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.disabled = disabled;
    element?.append(submit);

    for (const modifier of [{ ctrlKey: true }, { metaKey: true }]) {
      submit.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, ...modifier }));
    }

    await settle();

    expect(action.runs).toHaveLength(runs);
  });

  it('reports the action failure through describeError', async () => {
    const fixture = await render('Valeros', async () => {
      throw new Error('500');
    });

    fixture.componentInstance.submission.run();
    await settle();

    expect(fixture.componentInstance.submission.status()).toBe(AsyncStatus.Error);
    expect(fixture.componentInstance.submission.errorMessage()).toBe('Could not create');
  });
});
