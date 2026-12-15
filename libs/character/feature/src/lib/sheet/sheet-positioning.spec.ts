import { CharacterBuilder } from '@pioneer/character/domain/testing';
import { PositioningEffect } from '@pioneer/rules/engine';
import { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder } from '@pioneer/rules/rule-elements/testing';
import { ContentId, ContentKind } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { putCompanionsInForce } from '../data/registry-companions';
import { sheetPositioning } from './sheet-positioning';

const pack = new ContentPackBuilder().withItem(ContentKind.CompanionSpecies, 'dromaeosaur', {
  block: {
    size: 'small',
    attributes: { str: 3, dex: 1, con: 2, int: -4, wis: 2, cha: 0 },
    ancestryHp: 8,
    extraSkill: 'acrobatics',
    speed: 40,
    attacks: [{ slug: 'jaws', attribute: 'str', damage: { dice: 1, die: 'd8', damageType: 'piercing' } }],
    supportRules: [{ key: 'FlankingOverride', feet: 10 }],
  },
});

const SPECIES = ContentId.parse(pack.idOf(ContentKind.CompanionSpecies, 'dromaeosaur'));

function registryOf(): ContentRegistry {
  const registry = new ContentRegistry();
  registry.register(pack.build());

  return registry;
}

describe(sheetPositioning, () => {
  it('states the flanking override of a companion that is supporting', () => {
    const registry = registryOf();
    putCompanionsInForce(registry, { companions: [], present: [], supporting: [SPECIES] });

    const lines = sheetPositioning(registry, new CharacterBuilder().build());

    expect(lines.map(({ effect, text }) => [effect, text])).toStrictEqual([
      [PositioningEffect.Flanking, { key: 'engine.positioning.flanking', params: { feet: 10 } }],
    ]);
  });

  it('states nothing once the companion stops supporting', () => {
    const registry = registryOf();
    putCompanionsInForce(registry, { companions: [], present: [], supporting: [SPECIES] });
    putCompanionsInForce(registry, { companions: [], present: [], supporting: [] });

    expect(sheetPositioning(registry, new CharacterBuilder().build())).toStrictEqual([]);
  });
});
