import { EffectChange, EffectStatusKind } from '@pioneer/rules/engine';
import type { AdjustStrikeEffect, EffectStatus, StrikeEffect } from '@pioneer/rules/engine';
import { WeaponCategory } from '@pioneer/rules/rule-elements';
import { ContentId, DamageType, DieSize, ModifierType, Slug, Trait, WeaponDamage } from '@pioneer/rules/sdk';

import { line } from '../testing/breakdown-fixtures';
import type { PreviewEffect } from './entry-preview';
import type { FIREBALL } from './entry-preview.fixtures';

/** An attack of its own an entry gives (jaws: 1d8 piercing, finesse), as the engine summarises it. */
export function strikePreviewEffect(entryId: typeof FIREBALL, status?: EffectStatus): PreviewEffect {
  const entry = ContentId.parse(entryId);
  const { modifier } = line(entry, { type: ModifierType.Status, value: 0 });

  const strike: StrikeEffect = {
    change: EffectChange.Strike,
    rule: modifier.id,
    label: modifier.label,
    origin: modifier.origin,
    status: status ?? { kind: EffectStatusKind.Applied },
    fist: false,
    slug: Slug.parse('jaws'),
    category: WeaponCategory.Unarmed,
    traits: [Trait.parse('finesse')],
    damage: WeaponDamage.parse({ dice: 1, die: DieSize.D8, damageType: DamageType.Piercing }),
  };

  return { statistic: undefined, line: strike, traits: ['Finesse'] };
}

/** A change an entry makes to Strikes, as the engine summarises it; `traits` names the trait an adjustment adds. */
export function adjustStrikePreviewEffect(
  entryId: typeof FIREBALL,
  options: Pick<AdjustStrikeEffect, 'property' | 'mode' | 'value' | 'reach'> & {
    readonly traits?: ReadonlyArray<string>;
  },
): PreviewEffect {
  const entry = ContentId.parse(entryId);
  const { modifier } = line(entry, { type: ModifierType.Status, value: 0 });
  const { traits, ...fields } = options;

  const adjust: AdjustStrikeEffect = {
    change: EffectChange.AdjustStrike,
    rule: modifier.id,
    label: modifier.label,
    origin: modifier.origin,
    status: { kind: EffectStatusKind.Applied },
    ...fields,
  };

  return traits === undefined ? { statistic: undefined, line: adjust } : { statistic: undefined, line: adjust, traits };
}
