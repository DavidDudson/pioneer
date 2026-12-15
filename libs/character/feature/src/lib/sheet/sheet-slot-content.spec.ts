import { computed } from '@angular/core';
import { CompanionId, CompanionName, CompanionStatus } from '@pioneer/character/domain';
import type { Companion, CompanionsPlay } from '@pioneer/character/domain';
import { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder } from '@pioneer/rules/rule-elements/testing';
import { CompanionKind, ContentId, ContentKind, HitPoints, SlotKey } from '@pioneer/rules/sdk';
import { fixedClock, newId } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { companionReadsOf, putCompanionsInForce } from '../data/registry-companions';
import { sheetSlotContent } from './sheet-slot-content';

const pack = new ContentPackBuilder().withItem(ContentKind.CompanionSpecies, 'ape', {
  block: {
    size: 'small',
    attributes: { str: 3, dex: 1, con: 2, int: -4, wis: 2, cha: 0 },
    ancestryHp: 8,
    extraSkill: 'intimidation',
    speed: 25,
    attacks: [{ slug: 'fist', attribute: 'str', damage: { dice: 1, die: 'd8', damageType: 'bludgeoning' } }],
  },
});

const APE = ContentId.parse(pack.idOf(ContentKind.CompanionSpecies, 'ape'));

/** A registry the content has been registered on. */
function registryOf(): ContentRegistry {
  const registry = new ContentRegistry();
  registry.register(pack.build());

  return registry;
}

function companion(kind: CompanionKind): Companion {
  return {
    id: CompanionId.parse(newId()),
    kind,
    name: CompanionName.parse('Bruno'),
    form: { species: APE },
    grantedBy: SlotKey.parse('feat:animal-companion:0'),
    createdAt: fixedClock('2026-12-05T10:00:00Z').now(),
    archived: undefined,
  };
}

function playOf(each: Companion, status: CompanionStatus, supporting: boolean): CompanionsPlay {
  return {
    [each.id]: {
      status,
      damage: HitPoints.parse(0),
      temp: HitPoints.parse(0),
      conditions: [],
      commanded: false,
      supporting,
    },
  };
}

describe(sheetSlotContent, () => {
  it('holds no companions for a registry nothing was recorded on', () => {
    expect(sheetSlotContent(registryOf())).not.toHaveProperty('companions');
  });

  it('reads the live companions, those present and the species supporting', () => {
    const registry = registryOf();
    const bruno = companion(CompanionKind.AnimalCompanion);
    putCompanionsInForce(registry, companionReadsOf([bruno], playOf(bruno, CompanionStatus.Active, true)));

    expect(sheetSlotContent(registry)).toMatchObject({
      companions: [CompanionKind.AnimalCompanion],
      presentCompanions: [CompanionKind.AnimalCompanion],
      supportingSpecies: [APE],
    });
  });

  it('keeps a familiar that is away live but not present', () => {
    const registry = registryOf();
    const familiar = companion(CompanionKind.Familiar);
    putCompanionsInForce(registry, companionReadsOf([familiar], playOf(familiar, CompanionStatus.Absent, false)));

    expect(sheetSlotContent(registry)).toMatchObject({
      companions: [CompanionKind.Familiar],
      presentCompanions: [],
    });
  });

  it('drops the Support Benefit when the master next turn clears supporting', () => {
    const registry = registryOf();
    const bruno = companion(CompanionKind.AnimalCompanion);
    const supporting = computed(() => sheetSlotContent(registry).supportingSpecies);
    putCompanionsInForce(registry, companionReadsOf([bruno], playOf(bruno, CompanionStatus.Active, true)));

    expect(supporting()).toStrictEqual([APE]);

    putCompanionsInForce(registry, companionReadsOf([bruno], playOf(bruno, CompanionStatus.Active, false)));

    expect(supporting()).toBeUndefined();
  });

  it('shares one read while the companions are unchanged', () => {
    const registry = registryOf();
    const bruno = companion(CompanionKind.AnimalCompanion);
    putCompanionsInForce(registry, companionReadsOf([bruno], playOf(bruno, CompanionStatus.Active, true)));
    const first = sheetSlotContent(registry);
    putCompanionsInForce(registry, companionReadsOf([bruno], playOf(bruno, CompanionStatus.Active, true)));

    expect(sheetSlotContent(registry)).toBe(first);
  });
});
