import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EffectStatusKind, SpecializationKind } from '@pioneer/rules/engine';
import type { EffectStatus } from '@pioneer/rules/engine';
import {
  AdjustedCheck,
  DamageDiceCategory,
  DamageProperty,
  NumericAlterationMode,
  RollKept,
} from '@pioneer/rules/rule-elements';
import { DamageType, DiceCount, RulesMessage } from '@pioneer/rules/sdk';
import { message } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { provideRichTextTesting } from '../testing/provide-rich-text-testing';
import type { EntryPreview } from './entry-preview';
import { EntryPreviewView } from './entry-preview.component';
import { FIREBALL, FIREBALL_PREVIEW } from './entry-preview.fixtures';
import {
  ALTERATION_LINE,
  DEGREE_LINE,
  DICE_LINE,
  NOTE_LINE,
  ROLL_TWICE_LINE,
  rollPreviewEffect,
  SPECIALIZATION_LINE,
} from './entry-preview.roll-fixtures';
import type { RollElementLine } from './entry-preview.roll-fixtures';

function render(preview: EntryPreview): HTMLElement {
  TestBed.configureTestingModule({ providers: [provideRichTextTesting(), provideRouter([])] });
  const fixture: ComponentFixture<EntryPreviewView> = TestBed.createComponent(EntryPreviewView);
  fixture.componentRef.setInput('preview', preview);
  fixture.detectChanges();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

/** What the preview says of one roll element, its targets named as given. */
function words(
  element: RollElementLine,
  options: { readonly targets?: ReadonlyArray<string>; readonly status?: EffectStatus } = {},
): string {
  const effects = [rollPreviewEffect(FIREBALL, { element, ...options })];

  return render({ ...FIREBALL_PREVIEW, effects }).textContent;
}

describe('roll elements in an entry preview', () => {
  const NAMED = { targets: ['Strike damage'] };

  it('words a note with its title and the degrees it shows on', () => {
    expect(words(NOTE_LINE, NAMED)).toContain('Adds a note to Strike damage rolls (Flare), on a success');
  });

  it('words the category of dice with a die, splash included', () => {
    const splash = { ...DICE_LINE, category: DamageDiceCategory.Splash };
    expect(words(splash, NAMED)).toContain('splash damage on Strike damage rolls');
  });

  it('words a note with no title for every degree', () => {
    const note = { ...NOTE_LINE, title: undefined, outcome: [] };
    expect(words(note, NAMED)).toContain('Adds a note to Strike damage rolls');
  });

  it('words dice an element adds, with their type and category, and a critical hit', () => {
    const dice = { ...DICE_LINE, category: DamageDiceCategory.Persistent, critical: true };
    expect(words(dice, NAMED)).toContain('Adds 2d6 fire persistent damage on Strike damage rolls, on a critical hit');
  });

  it('words more dice', () => {
    const more = { ...DICE_LINE, die: undefined, damageType: undefined, dice: DiceCount.parse(1) };
    expect(words(more, NAMED)).toContain('Adds 1 damage die on Strike damage rolls');
  });

  it('words a new type for the dice', () => {
    const retype = { ...DICE_LINE, die: undefined, dice: undefined, retype: DamageType.Cold };
    expect(words(retype, NAMED)).toContain('Changes the damage type of the dice to cold on Strike damage rolls');
  });

  it('words splash for each weapon die', () => {
    const splash = { ...DICE_LINE, die: undefined, category: DamageDiceCategory.Splash, perWeaponDie: true };
    expect(words(splash, NAMED)).toContain('Adds 2 fire splash damage for each weapon damage die');
  });

  it('words dice that ignore resistance', () => {
    expect(words({ ...DICE_LINE, ignoresResistance: true }, NAMED)).toContain(', ignoring resistance');
  });

  it('words the degrees an adjustment moves, and what it is limited to', () => {
    const adjustment = { ...DEGREE_LINE, checkType: AdjustedCheck.Save };

    expect(words(adjustment, { targets: ['Saving throws'] })).toContain(
      'success becomes one degree better on Saving throws (saves only)',
    );
  });

  it('words fortune', () => {
    expect(words(ROLL_TWICE_LINE, { targets: ['Skill checks'] })).toContain(
      'Fortune: roll twice, keep the higher on Skill checks',
    );
  });

  it('words misfortune', () => {
    const misfortune = { ...ROLL_TWICE_LINE, keep: RollKept.Lower };
    expect(words(misfortune, { targets: ['Skill checks'] })).toContain('Misfortune: roll twice, keep the lower');
  });

  it('words a change to the number of damage dice', () => {
    expect(words(ALTERATION_LINE, NAMED)).toContain('Adds 1 to the number of damage dice on Strike damage rolls');
  });

  it.each([
    [NumericAlterationMode.Add, 'Adds 1 to the number of damage dice'],
    [NumericAlterationMode.Subtract, 'Takes 1 from the number of damage dice'],
    [NumericAlterationMode.Multiply, 'Multiplies the number of damage dice by 1'],
    [NumericAlterationMode.Upgrade, 'Raises the number of damage dice to at least 1'],
    [NumericAlterationMode.Downgrade, 'Lowers the number of damage dice to at most 1'],
    [NumericAlterationMode.Override, 'Sets the number of damage dice to 1'],
  ])('words a %s of the number of damage dice', (mode, expected) => {
    const alteration = { ...ALTERATION_LINE, alteration: { ...ALTERATION_LINE.alteration, mode } };

    expect(words(alteration, NAMED)).toContain(`${expected} on Strike damage rolls`);
  });

  it('words a change to the type of the damage dice', () => {
    const alteration = {
      ...ALTERATION_LINE,
      alteration: { property: DamageProperty.DamageType, value: DamageType.Fire },
    };

    expect(words(alteration, NAMED)).toContain('Changes the damage type of the dice to fire on Strike damage rolls');
  });

  it('words which critical specialization effect an element gives', () => {
    expect(words(SPECIALIZATION_LINE)).toContain('critical specialization effect of its weapon group');
  });

  it('words a grievous critical specialization', () => {
    const grievous = { ...SPECIALIZATION_LINE, kind: SpecializationKind.Grievous };
    expect(words(grievous)).toContain('grievous critical specialization effect');
  });

  it('shows a target as written when the caller named none', () => {
    expect(words(ROLL_TWICE_LINE)).toContain('keep the higher on skill check');
  });

  it('marks a line that counts only sometimes', () => {
    const conditional = { kind: EffectStatusKind.Conditional, summary: undefined } as const;

    expect(words(ROLL_TWICE_LINE, { status: conditional })).toContain(
      'Fortune: roll twice, keep the higher on skill check (Conditional)',
    );
  });

  it('marks a line whose formula failed', () => {
    const failure = {
      kind: EffectStatusKind.Failed,
      error: message(RulesMessage.DamageDiceNeedsDice),
      position: undefined,
    } as const;

    expect(words(DICE_LINE, { status: failure })).toContain('(Failed)');
  });

  it('words no invented count for dice whose formula failed', () => {
    const failure = {
      kind: EffectStatusKind.Failed,
      error: message(RulesMessage.DamageDiceNeedsDice),
      position: undefined,
    } as const;

    const dice = { ...DICE_LINE, dice: undefined };

    expect(words(dice, { status: failure })).toContain('Changes the damage dice on strike damage rolls (Failed)');
  });
});
