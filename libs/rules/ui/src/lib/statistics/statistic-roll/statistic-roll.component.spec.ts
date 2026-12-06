import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { RollKept, SubstitutedRoll } from '@pioneer/rules/elements';
import { RollEffectStatusKind } from '@pioneer/rules/engine';
import type {
  BreakdownLine,
  DegreeAdjustmentLine,
  RollEffects,
  RollTwiceLine,
  StatisticValue,
  SubstituteRollLine,
} from '@pioneer/rules/engine';
import { DegreeChange, ModifierType, Predicate, RuleSlug, StatisticKind } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import {
  IN_DARKNESS,
  line,
  ruleId,
  statistic,
  STEADY_GRIP,
  SURE_FOOTING,
  term,
} from '../../testing/breakdown-fixtures';
import { provideRulesUiI18nTesting } from '../../testing/provide-rich-text-testing';
import { STATISTIC_ROLLER } from '../statistic-roller';
import { StatisticRoll } from './statistic-roll.component';

async function renderStatistic(value: StatisticValue): Promise<ComponentFixture<StatisticRoll>> {
  TestBed.configureTestingModule({
    providers: [
      provideRulesUiI18nTesting(),
      { provide: STATISTIC_ROLLER, useValue: { roll: (): undefined => undefined } },
    ],
  });
  const fixture = TestBed.createComponent(StatisticRoll);
  fixture.componentRef.setInput('name', 'Acrobatics');
  fixture.componentRef.setInput('kind', StatisticKind.Check);
  fixture.componentRef.setInput('statistic', value);
  await fixture.whenStable();

  return fixture;
}

async function render(total: number): Promise<ComponentFixture<StatisticRoll>> {
  TestBed.configureTestingModule({
    providers: [
      provideRulesUiI18nTesting(),
      { provide: STATISTIC_ROLLER, useValue: { roll: (): undefined => undefined } },
    ],
  });
  const fixture = TestBed.createComponent(StatisticRoll);
  fixture.componentRef.setInput('name', 'Acrobatics');
  fixture.componentRef.setInput('kind', StatisticKind.Check);
  fixture.componentRef.setInput('statistic', statistic('skill:acrobatics', { base: [term(`${total}`, total)] }));
  await fixture.whenStable();

  return fixture;
}

function labelOf(fixture: ComponentFixture<StatisticRoll>): HTMLElement | null {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return (fixture.nativeElement as HTMLElement).querySelector('button[aria-label^="Roll Acrobatics"] span');
}

/** The roll button of a check with the given lines and roll effects. */
async function renderCues(
  lines: ReadonlyArray<BreakdownLine>,
  rollEffects?: RollEffects,
): Promise<HTMLButtonElement | null> {
  const base = statistic('skill:acrobatics', { base: [term('5', 5)], lines });
  const fixture = await renderStatistic(rollEffects === undefined ? base : { ...base, rollEffects });

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return (fixture.nativeElement as HTMLElement).querySelector('button');
}

describe(StatisticRoll, () => {
  it('reads the signed modifier it rolls', async () => {
    expect(labelOf(await render(10))?.textContent.trim()).toBe('+10');
  });

  it('reads a penalty with its minus sign', async () => {
    expect(labelOf(await render(-3))?.textContent.trim()).toBe('-3');
  });

  it('keeps the width of "+10" at least and sets the label in monospace, so the buttons line up', async () => {
    const label = labelOf(await render(1));

    expect(label?.classList).toContain('min-w-modifier');
    expect(label?.classList).toContain('font-mono');
  });

  describe('cues', () => {
    const BONUS = line(STEADY_GRIP, { type: ModifierType.Status, value: 2 });
    const PENALTY = line(STEADY_GRIP, { type: ModifierType.Status, value: -2 });
    const CONDITIONAL = line(STEADY_GRIP, { type: ModifierType.Status, value: 2, status: IN_DARKNESS });

    const FORTUNE: RollTwiceLine = {
      id: ruleId(STEADY_GRIP, 1),
      label: { entry: STEADY_GRIP },
      keep: RollKept.Higher,
      status: { kind: RollEffectStatusKind.Applied },
    };

    const SHIFT: DegreeAdjustmentLine = {
      id: ruleId(SURE_FOOTING, 1),
      label: { entry: SURE_FOOTING },
      adjustment: { success: DegreeChange.OneDegreeBetter },
      status: { kind: RollEffectStatusKind.Applied },
    };

    const SUBSTITUTE: SubstituteRollLine = {
      id: ruleId(STEADY_GRIP, 1),
      label: { entry: STEADY_GRIP },
      slug: RuleSlug.parse('assured'),
      value: SubstitutedRoll.parse(10),
      status: { kind: RollEffectStatusKind.Applied },
    };

    it('is neutral with nothing to show', async () => {
      const button = await renderCues([]);

      expect(button?.classList).toContain('bg-surface-sunken');
      expect(button?.textContent.trim()).toBe('+5');
    });

    it('colours the text green for a bonus', async () => {
      const button = await renderCues([BONUS]);

      expect(button?.classList).toContain('text-cue-positive-fg');
    });

    it('lets the label take the colour of the button instead of setting its own', async () => {
      const button = await renderCues([BONUS]);

      expect(button?.querySelector('span')?.classList).not.toContain('text-fg-default');
    });

    it('colours the text red for a penalty', async () => {
      const button = await renderCues([PENALTY]);

      expect(button?.classList).toContain('text-cue-negative-fg');
    });

    it('adds an asterisk and says so to screen readers when a line is conditional', async () => {
      const button = await renderCues([CONDITIONAL]);

      expect(button?.textContent.trim()).toBe('+5*');
      expect(button?.getAttribute('aria-label')).toContain('in some situations');
    });

    it('asterisks a conditional substituted roll', async () => {
      const button = await renderCues([], {
        rollTwice: [],
        degreeAdjustments: [],
        substitutions: [
          {
            ...SUBSTITUTE,
            status: {
              kind: RollEffectStatusKind.Conditional,
              when: Predicate.parse(['lighting:darkness']),
              summary: undefined,
            },
          },
        ],
      });

      expect(button?.textContent.trim()).toBe('+5*');
    });

    it('fills the background for fortune', async () => {
      const button = await renderCues([], { rollTwice: [FORTUNE], degreeAdjustments: [], substitutions: [] });

      expect(button?.classList).toContain('bg-cue-positive-bg');
    });

    it('colours the border for a shifted degree', async () => {
      const button = await renderCues([], { rollTwice: [], degreeAdjustments: [SHIFT], substitutions: [] });

      expect(button?.classList).toContain('border-cue-marked-line');
    });
  });
});

interface Flat {
  readonly fixture: ComponentFixture<StatisticRoll>;
  readonly flats: Array<number>;
}

async function renderFlat(kind: StatisticKind): Promise<Flat> {
  const flats: Array<number> = [];
  TestBed.configureTestingModule({
    providers: [
      provideRulesUiI18nTesting(),
      {
        provide: STATISTIC_ROLLER,
        useValue: {
          roll: (): undefined => undefined,
          rollFlat: (_name: string, modifier: number): void => {
            flats.push(modifier);
          },
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(StatisticRoll);
  fixture.componentRef.setInput('name', 'Class DC');
  fixture.componentRef.setInput('kind', kind);
  fixture.componentRef.setInput('flat', true);
  fixture.componentRef.setInput('statistic', statistic('class-dc', { base: [term('25', 25)] }));
  await fixture.whenStable();

  return { fixture, flats };
}

describe('a flat roll', () => {
  it('rolls one d20 plus the total of a DC', async () => {
    const { fixture, flats } = await renderFlat(StatisticKind.Dc);
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(button?.textContent.trim()).toBe('+25');
    button?.click();
    expect(flats).toStrictEqual([25]);
  });
});
