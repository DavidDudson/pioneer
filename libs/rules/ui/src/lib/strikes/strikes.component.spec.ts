import type { Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import type { RuleId } from '@pioneer/rules/engine';
import { Selector } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { STATISTIC_ROLLER } from '../statistics/statistic-roller';
import type { RollableStatistic, StatisticRoller } from '../statistics/statistic-roller';
import { ENTRY_NAMES } from '../testing/breakdown-fixtures';
import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import {
  claimableStrike,
  CONDITIONAL_STRIKE,
  DARKNESS_RULE,
  FAILED_STRIKE,
  FIGHTER_STRIKES,
  NO_DAMAGE_STRIKE,
  STEEL_SHIELD,
  THROWN_STRIKES,
} from '../testing/strike-fixtures';
import { StrikesView } from './strikes.component';
import type { NamedStrike } from './strikes.component';

function textOf(element: Element): string {
  return element.textContent.replaceAll(/\s+/gu, ' ').trim();
}

/** What `render` shows the component: the Strikes, and any providers a test adds (a roller). */
async function render(
  strikes: ReadonlyArray<NamedStrike> | undefined,
  providers: ReadonlyArray<Provider> = [],
): Promise<ComponentFixture<StrikesView>> {
  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting(), ...providers] });
  const fixture = TestBed.createComponent(StrikesView);
  fixture.componentRef.setInput('strikes', strikes);
  fixture.componentRef.setInput('entryNames', ENTRY_NAMES);
  await fixture.whenStable();

  return fixture;
}

/** An input to set on a rendered component. */
interface Input {
  readonly name: string;
  readonly value: unknown;
}

/** Sets `input` on a rendered component and lets it settle. */
async function change(fixture: ComponentFixture<StrikesView>, input: Input | undefined): Promise<void> {
  if (input !== undefined) {
    fixture.componentRef.setInput(input.name, input.value);
  }

  await fixture.whenStable();
}

function hostOf(fixture: ComponentFixture<StrikesView>): HTMLElement {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

/** The Strikes' rows, without the breakdowns' own list items. */
function rowsOf(fixture: ComponentFixture<StrikesView>): Array<Element> {
  return [...hostOf(fixture).querySelectorAll('pio-strike-row')];
}

/** Each row's summary: the name and attack modifier. */
function summariesOf(fixture: ComponentFixture<StrikesView>): Array<string> {
  return [...hostOf(fixture).querySelectorAll('summary')].map((summary) => textOf(summary));
}

/** The text of `strikes` rendered, shields held or not. */
async function renderedText(strikes: ReadonlyArray<NamedStrike> | undefined, input?: Input): Promise<string> {
  const fixture = await render(strikes);
  await change(fixture, input);

  return textOf(hostOf(fixture));
}

/** The text of each row of the Fighter's Strikes. */
async function fighterRows(): Promise<Array<string>> {
  return rowsOf(await render(FIGHTER_STRIKES)).map((row) => textOf(row));
}

describe(StrikesView, () => {
  it('names each Strike in its summary with its attack modifier', async () => {
    const fixture = await render(FIGHTER_STRIKES);

    expect(summariesOf(fixture)).toStrictEqual(['Longsword +9', 'Dagger +9']);
  });

  it.each([
    [
      'shows the damage roll: its dice, the flat bonus and the type, a striking rune adding a die',
      ['1d8+4 slashing', '2d4 piercing'],
    ],
    [
      'gives an agile weapon the smaller multiple attack penalty',
      ['Multiple attack penalty -5 / -10', 'Multiple attack penalty -4 / -8'],
    ],
    [
      'shows the attack at each step of the multiple attack penalty, the agile weapon losing less',
      ['Attack +9 / +4 / -1', 'Attack +9 / +5 / +1'],
    ],
  ])('%s', async (_title, expected) => {
    const rows = await fighterRows();

    for (const [index, text] of expected.entries()) {
      expect(rows[index]).toContain(text);
    }
  });

  it("names a Strike's traits, each opening its card", async () => {
    const [, dagger] = rowsOf(await render(FIGHTER_STRIKES));

    expect(dagger?.textContent).toContain('Agile');
    expect(dagger?.textContent).toContain('Finesse');
    expect(dagger?.querySelectorAll('pio-trait-chip')).toHaveLength(2);
  });

  it('words the attack and damage lines that hold only in some situations beneath each', async () => {
    const host = hostOf(await render(CONDITIONAL_STRIKE));
    const captions = [...host.querySelectorAll('pio-statistic-conditions')].map((conditions) => textOf(conditions));

    expect(captions).toStrictEqual([
      '+1 circumstance when you are in darkness (Gloom Walker)',
      '+2 status when you are in darkness (Gloom Walker)',
    ]);
  });

  it('words no conditions for a Strike whose lines all apply', async () => {
    const rows = await fighterRows();

    expect(rows.filter((row) => row.includes(' when '))).toStrictEqual([]);
  });

  it.each([
    [
      'lists a held shield with its Hardness, Hit Points and Broken Threshold',
      FIGHTER_STRIKES,
      'Steel Shield: Hardness 5, HP 20, Broken Threshold 10',
    ],
    ['lists a held shield when there are no Strikes', [], 'Steel Shield'],
  ])('%s', async (_title, strikes, expected) => {
    await expect(renderedText(strikes, { name: 'shields', value: [STEEL_SHIELD] })).resolves.toContain(expected);
  });

  it('opens to the attack roll and the damage bonus', async () => {
    const fixture = await render(FIGHTER_STRIKES);
    hostOf(fixture).querySelector('summary')?.click();
    await change(fixture, undefined);

    expect(textOf(hostOf(fixture))).toContain('Attack roll');
    expect(textOf(hostOf(fixture))).toContain('Damage bonus');
  });

  it.each([
    ['marks a Strike whose attack could not be derived as failed', FAILED_STRIKE, 'Failed'],
    ['says a weapon with no dice does no damage', NO_DAMAGE_STRIKE, 'No damage'],
    ['says there are none', [], 'No Strikes listed yet'],
  ])('%s', async (_title, strikes, expected) => {
    await expect(renderedText(strikes)).resolves.toContain(expected);
  });

  it('shows a thrown stack range, persistent and splash damage, and how many are left', async () => {
    const [fire] = rowsOf(await render(THROWN_STRIKES)).map((row) => textOf(row));

    expect(fire).toContain('1d8 fire');
    expect(fire).toContain('Range increment 20 ft');
    expect(fire).toContain('1 persistent fire');
    expect(fire).toContain('1 fire splash');
    expect(fire).toContain('3 in stack');
  });

  it('shows holy water splash in its own type', async () => {
    const water = rowsOf(await render(THROWN_STRIKES))
      .map((row) => textOf(row))
      .at(1);

    expect(water).toContain('1 spirit splash');
    expect(water).toContain('1 in stack');
  });

  it('shows placeholder rows while loading', async () => {
    const fixture = await render(undefined);

    expect(hostOf(fixture).querySelectorAll('fr-skeleton').length).toBeGreaterThan(0);
  });

  it('rolls a Strike attack from a button beside it, only where the page provides a roller', async () => {
    const rolled: Array<RollableStatistic> = [];

    const roller = {
      provide: STATISTIC_ROLLER,
      useValue: {
        roll: (rollable: RollableStatistic): undefined => {
          rolled.push(rollable);
        },
      },
    };

    const fixture = await render(FIGHTER_STRIKES, [roller]);
    const buttons = hostOf(fixture).querySelectorAll<HTMLButtonElement>('button[aria-label^="Roll "]');

    expect([...buttons].map((button) => button.getAttribute('aria-label'))).toStrictEqual([
      expect.stringMatching(/^Roll Longsword [+-]\d+$/u),
      expect.stringMatching(/^Roll Dagger [+-]\d+$/u),
    ]);

    buttons[0]?.click();

    expect(rolled.map(({ name }) => name)).toStrictEqual(['Longsword']);

    TestBed.resetTestingModule();
    const plain = await render(FIGHTER_STRIKES);

    expect(hostOf(plain).querySelectorAll('button[aria-label^="Roll "]')).toHaveLength(0);
  });
});

interface Claim {
  readonly selector: Selector;
  readonly rule: RuleId;
  readonly on: boolean;
}

async function renderClaiming(
  strikes: ReadonlyArray<NamedStrike>,
  claims: Array<Claim> | undefined,
): Promise<ComponentFixture<StrikesView>> {
  const roller: StatisticRoller = {
    roll: () => undefined,
    claim: (selector, rule, on) => {
      claims?.push({ selector, rule, on });
    },
  };

  return render(strikes, claims === undefined ? [] : [{ provide: STATISTIC_ROLLER, useValue: roller }]);
}

function toggleOf(fixture: ComponentFixture<StrikesView>): HTMLButtonElement {
  const toggle = hostOf(fixture).querySelector<HTMLButtonElement>('pio-statistic-conditions button');

  if (toggle === null) {
    throw new Error('Expected a situation toggle');
  }

  return toggle;
}

describe('StrikesView situations', () => {
  it('offers an attack line as a toggle that claims its situation for that Strike', async () => {
    const claims: Array<Claim> = [];
    const fixture = await renderClaiming(claimableStrike(false), claims);

    const toggle = toggleOf(fixture);

    expect(textOf(toggle)).toBe('+1 circumstance when you are in darkness (Gloom Walker)');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    toggle.click();

    expect(claims).toStrictEqual([{ selector: Selector.parse('strike:longsword'), rule: DARKNESS_RULE, on: true }]);
  });

  it('counts a claimed situation in the attack and in each step of the multiple attack penalty', async () => {
    const fixture = await renderClaiming(claimableStrike(true), []);

    expect(toggleOf(fixture).getAttribute('aria-pressed')).toBe('true');
    expect(summariesOf(fixture)).toStrictEqual(['Longsword +10']);
    expect(textOf(hostOf(fixture))).toContain('Attack +10 / +5 / +0');
  });

  it('leaves the attack as it was while the situation is not claimed', async () => {
    const fixture = await renderClaiming(claimableStrike(false), []);

    expect(summariesOf(fixture)).toStrictEqual(['Longsword +9']);
    expect(textOf(hostOf(fixture))).toContain('Attack +9 / +4 / -1');
  });

  it('lets go of a claimed situation when its toggle is flipped back', async () => {
    const claims: Array<Claim> = [];
    const fixture = await renderClaiming(claimableStrike(true), claims);

    toggleOf(fixture).click();

    expect(claims.map(({ on }) => on)).toStrictEqual([false]);
  });

  it('words the line as plain text where nothing can claim it', async () => {
    const fixture = await renderClaiming(claimableStrike(false), undefined);

    expect(hostOf(fixture).querySelector('pio-statistic-conditions button')).toBeNull();
    expect(textOf(hostOf(fixture))).toContain('+1 circumstance when you are in darkness (Gloom Walker)');
  });
});

describe('StrikesView in a form', () => {
  it('names the weapon Strikes the form replaces beneath the list', async () => {
    const text = renderedText(FIGHTER_STRIKES.slice(0, 1), { name: 'suppressed', value: ['Longsword', 'Dagger'] });

    await expect(text).resolves.toContain('Replaced by your form: Longsword, Dagger. The base sheet lists them.');
  });

  it('says nothing out of a form', async () => {
    await expect(renderedText(FIGHTER_STRIKES)).resolves.not.toContain('Replaced by your form');
  });
});
