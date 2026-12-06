import type { CompanionLine, CompanionStatistic } from '@pioneer/rules/engine';
import { CompanionSource } from '@pioneer/rules/engine';
import { CompanionTier, Proficiency } from '@pioneer/rules/sdk';
import type { CompanionCardLine } from '@pioneer/rules/ui';

import { ATTRIBUTE_KEYS } from './sheet-companion-facts';
import type { Translate } from './sheet-companion-facts';

/** The message keys of what a companion's number is made of. */
const CompanionLineMessage = {
  StatBlock: 'character.sheet.companions.lines.statBlock',
  Tier: 'character.sheet.companions.lines.tier',
  Level: 'character.sheet.companions.lines.level',
  Proficiency: 'character.sheet.companions.lines.proficiency',
  Attribute: 'character.sheet.companions.lines.attribute',
  Base: 'character.sheet.companions.lines.base',
  Master: 'character.sheet.companions.lines.master',
  Ability: 'character.sheet.companions.lines.ability',
} as const;

const TIER_KEYS: Readonly<Record<CompanionTier, string>> = {
  [CompanionTier.Young]: 'rules.companionCard.tier.young',
  [CompanionTier.Mature]: 'rules.companionCard.tier.mature',
  [CompanionTier.Nimble]: 'rules.companionCard.tier.nimble',
  [CompanionTier.Savage]: 'rules.companionCard.tier.savage',
  [CompanionTier.Specialized]: 'rules.companionCard.tier.specialized',
};

const RANK_KEYS: Readonly<Record<Proficiency, string>> = {
  [Proficiency.Untrained]: 'rules.proficiency.untrained',
  [Proficiency.Trained]: 'rules.proficiency.trained',
  [Proficiency.Expert]: 'rules.proficiency.expert',
  [Proficiency.Master]: 'rules.proficiency.master',
  [Proficiency.Legendary]: 'rules.proficiency.legendary',
};

/** What a line is called: its source, with the tier, rank or attribute it names. */
function lineName({ source, tier, rank, attribute }: CompanionLine, translate: Translate): string {
  switch (source) {
    case CompanionSource.StatBlock: {
      return translate(CompanionLineMessage.StatBlock);
    }

    case CompanionSource.Tier: {
      return translate(CompanionLineMessage.Tier, { tier: tier === undefined ? '' : translate(TIER_KEYS[tier]) });
    }

    case CompanionSource.Level: {
      return translate(CompanionLineMessage.Level);
    }

    case CompanionSource.Proficiency: {
      return translate(CompanionLineMessage.Proficiency, {
        rank: rank === undefined ? '' : translate(RANK_KEYS[rank]),
      });
    }

    case CompanionSource.Attribute: {
      return translate(CompanionLineMessage.Attribute, {
        attribute: attribute === undefined ? '' : translate(ATTRIBUTE_KEYS[attribute]),
      });
    }

    case CompanionSource.Base: {
      return translate(CompanionLineMessage.Base);
    }

    case CompanionSource.Master: {
      return translate(CompanionLineMessage.Master);
    }

    case CompanionSource.Ability: {
      return translate(CompanionLineMessage.Ability);
    }

    default: {
      return source satisfies never;
    }
  }
}

/** The lines behind a number, worded for the card; they add up to its total. */
export function cardLines(
  statistic: Pick<CompanionStatistic, 'lines'>,
  translate: Translate,
): ReadonlyArray<CompanionCardLine> {
  return statistic.lines.map((line) => ({ name: lineName(line, translate), value: line.value }));
}
