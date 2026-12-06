import { CompanionSource } from '@pioneer/rules/engine';
import { Attribute, CompanionTier, Modifier, Proficiency } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { cardLines } from './sheet-companion-lines';

const translate = (key: string, params: Readonly<Record<string, string | number>> = {}): string =>
  `${key}${Object.values(params)
    .map((value) => `:${value}`)
    .join('')}`;

describe(cardLines, () => {
  it('names each line by its source and keeps its value, in order', () => {
    const lines = cardLines(
      {
        lines: [
          { source: CompanionSource.Base, value: Modifier.parse(10) },
          { source: CompanionSource.Tier, value: Modifier.parse(1), tier: CompanionTier.Mature },
          { source: CompanionSource.Attribute, value: Modifier.parse(3), attribute: Attribute.Dexterity },
          { source: CompanionSource.Proficiency, value: Modifier.parse(6), rank: Proficiency.Trained },
        ],
      },
      translate,
    );

    expect(lines).toStrictEqual([
      { name: 'character.sheet.companions.lines.base', value: 10 },
      { name: 'character.sheet.companions.lines.tier:rules.companionCard.tier.mature', value: 1 },
      { name: 'character.sheet.companions.lines.attribute:rules.attributes.short.dex', value: 3 },
      { name: 'character.sheet.companions.lines.proficiency:rules.proficiency.trained', value: 6 },
    ]);
  });
});
