import { CompanionArchiveReason, CompanionId, CompanionName, CompanionStatus } from '@pioneer/character/domain';
import type { Companion, CompanionsPlay } from '@pioneer/character/domain';
import { deriveCompanionStatistics } from '@pioneer/rules/engine';
import {
  CompanionKind,
  CompanionStatBlock,
  CompanionTier,
  ContentId,
  HitPoints,
  Level,
  Modifier,
  Proficiency,
  SlotKey,
} from '@pioneer/rules/sdk';
import { CompanionCardMovement, CompanionCardStatus, CompanionCardTier } from '@pioneer/rules/ui';
import type { CompanionCardView } from '@pioneer/rules/ui';
import { fixedClock, newId } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { companionCardView, highestTier, liveAnimalCompanions } from './sheet-companion';

const NOW = fixedClock('2026-12-05T10:00:00Z').now();

function bear(archived?: Companion['archived']): Companion {
  return {
    id: CompanionId.parse(newId()),
    kind: CompanionKind.AnimalCompanion,
    name: CompanionName.parse('Bruno'),
    form: { species: ContentId.parse(newId()) },
    grantedBy: SlotKey.parse('feat:animal-companion:0'),
    createdAt: NOW,
    archived,
  };
}

const block = CompanionStatBlock.parse({
  size: 'small',
  attributes: { str: 3, dex: 2, con: 2, int: -4, wis: 1, cha: 0 },
  ancestryHp: 8,
  extraSkill: 'survival',
  speed: 35,
  movement: { fly: 60 },
  senses: ['low-light vision'],
  special: [],
  attacks: [{ slug: 'jaws', attribute: 'str', damage: { dice: 1, die: 'd8', damageType: 'piercing' } }],
});

const statistics = deriveCompanionStatistics({
  level: Level.parse(2),
  block,
  tiers: new Set(),
  proficiencyBonus: (rank) => Modifier.parse(rank === Proficiency.Untrained ? 0 : 2 + 2),
});

const echo = (key: string): string => key;

/** The jaws of a bear whose Strength modifier is `str`, as the card words them. */
function jawsWith(str: number): CompanionCardView['strikes'][number] | undefined {
  const weak = deriveCompanionStatistics({
    level: Level.parse(2),
    block: CompanionStatBlock.parse({ ...block, attributes: { ...block.attributes, str } }),
    tiers: new Set(),
    proficiencyBonus: () => Modifier.parse(0),
  });

  const [jaws] = companionCardView({
    companion: bear(),
    species: 'Bear',
    statistics: weak,
    tiers: new Set(),
    play: {},
    translate: echo,
  }).strikes;

  return jaws;
}

function view(companion: Companion, play: CompanionsPlay = {}): CompanionCardView {
  return companionCardView({ companion, species: 'Bear', statistics, tiers: new Set(), play, translate: echo });
}

describe(liveAnimalCompanions, () => {
  it('keeps an animal companion that is not archived', () => {
    const live = bear();

    expect(liveAnimalCompanions([live])).toStrictEqual([live]);
  });

  it('leaves out an archived one', () => {
    expect(liveAnimalCompanions([bear({ at: NOW, reason: CompanionArchiveReason.Replaced })])).toStrictEqual([]);
  });

  it('is empty when the character has no companions', () => {
    expect(liveAnimalCompanions([])).toStrictEqual([]);
  });
});

describe(highestTier, () => {
  it('is young when no tier is held', () => {
    expect(highestTier(new Set())).toBe(CompanionCardTier.Young);
  });

  it('is the highest tier held', () => {
    expect(highestTier(new Set([CompanionTier.Mature, CompanionTier.Savage]))).toBe(CompanionCardTier.Savage);
  });
});

describe(companionCardView, () => {
  it('names the companion, its species and the statistics derived for it', () => {
    const card = view(bear());

    expect(card).toMatchObject({
      name: 'Bruno',
      species: 'Bear',
      tier: CompanionCardTier.Young,
      status: CompanionCardStatus.Active,
      hitPoints: { current: statistics.hitPoints.total, max: statistics.hitPoints.total, temp: 0 },
      armorClass: statistics.armorClass.total,
    });
  });

  it('lists the land Speed first and the other movement after it', () => {
    expect(view(bear()).speeds).toStrictEqual([
      { movement: CompanionCardMovement.Land, feet: 35 },
      { movement: CompanionCardMovement.Fly, feet: 60 },
    ]);
  });

  it('words an attack with its modifier and the dice its damage rolls', () => {
    const [jaws] = view(bear()).strikes;

    expect(jaws).toMatchObject({
      key: 'jaws',
      name: 'character.sheet.companions.strikes.jaws',
      expression: '1d8+3',
    });
  });

  it('words damage with a negative bonus without a plus sign', () => {
    expect(jawsWith(-1)?.expression).toBe('1d8-1');
  });

  it('words damage with no bonus as the dice alone', () => {
    expect(jawsWith(0)?.damage).toBe('1d8 rules.richText.damageType.piercing');
  });

  it('takes the damage and temporary Hit Points it has in play from its maximum', () => {
    const companion = bear();

    const card = view(companion, {
      [companion.id]: {
        status: CompanionStatus.Active,
        damage: HitPoints.parse(5),
        temp: HitPoints.parse(3),
        conditions: [],
        commanded: false,
        supported: false,
      },
    });

    expect(card.hitPoints).toStrictEqual({
      current: statistics.hitPoints.total - 5,
      max: statistics.hitPoints.total,
      temp: 3,
    });
  });

  it('shows the companion as supporting once its master used Support', () => {
    const companion = bear();

    const card = view(companion, {
      [companion.id]: {
        status: CompanionStatus.Active,
        damage: HitPoints.parse(0),
        temp: HitPoints.parse(0),
        conditions: [],
        commanded: false,
        supported: true,
      },
    });

    expect(card.supporting).toBe(true);
    expect(view(companion, {}).supporting).toBe(false);
  });

  it('says a dead companion is dead', () => {
    const companion = bear();

    const card = view(companion, {
      [companion.id]: {
        status: CompanionStatus.Dead,
        damage: statistics.hitPoints.total,
        temp: HitPoints.parse(0),
        conditions: [],
        commanded: false,
        supported: false,
      },
    });

    expect(card.status).toBe(CompanionCardStatus.Dead);
  });
});
