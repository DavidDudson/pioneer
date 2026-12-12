import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { LocaleFormat } from '@pioneer/frontier';
import { RollEffectStatusKind } from '@pioneer/rules/engine';
import type { SubstituteRollLine } from '@pioneer/rules/engine';
import { RuleSlug, SubstitutedRoll, SubstituteEffect } from '@pioneer/rules/rule-elements';
import { describe, expect, it } from 'vitest';

import { ruleId, STEADY_GRIP } from '../../testing/breakdown-fixtures';
import { provideRulesUiI18nTesting } from '../../testing/provide-rich-text-testing';
import { substituteRollText } from './roll-effect-words';

const LINE: SubstituteRollLine = {
  id: ruleId(STEADY_GRIP, 1),
  label: { entry: STEADY_GRIP },
  entry: STEADY_GRIP,
  endsAfterRoll: false,
  slug: RuleSlug.parse('assured'),
  value: SubstitutedRoll.parse(10),
  required: false,
  effectType: SubstituteEffect.Fortune,
  status: { kind: RollEffectStatusKind.Applied },
};

describe(substituteRollText, () => {
  it.each([
    {
      required: false,
      effectType: SubstituteEffect.Fortune,
      text: 'Substitute roll: you can use 10 in place of the die (Assurance)',
    },
    {
      required: true,
      effectType: SubstituteEffect.Fortune,
      text: 'Substitute roll: 10 replaces the die, with no choice (Assurance)',
    },
    {
      required: false,
      effectType: SubstituteEffect.Misfortune,
      text: 'Misfortune substitute roll: you can use 10 in place of the die (Assurance)',
    },
    {
      required: true,
      effectType: SubstituteEffect.Misfortune,
      text: 'Misfortune substitute roll: 10 replaces the die, with no choice (Assurance)',
    },
  ])('words required $required $effectType', ({ required, effectType, text }) => {
    TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting()] });

    const words = {
      i18n: TestBed.inject(TranslocoService),
      format: TestBed.inject(LocaleFormat),
      names: { entries: new Map([[STEADY_GRIP, 'Assurance']]) },
    };

    expect(substituteRollText({ ...LINE, required, effectType }, words)).toBe(text);
  });
});
