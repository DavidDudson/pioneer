import { ResourcesSpentSchema } from '@pioneer/character/domain';
import {
  CharacterBuilder,
  playerCoreClasses,
  playerCoreClassId,
  skillFixtures,
} from '@pioneer/character/domain/testing';
import { ContentRegistry } from '@pioneer/rules/elements';
import { ContentPackBuilder } from '@pioneer/rules/elements/testing';
import { describe, expect, it } from 'vitest';

import { familiarAbilityViews } from './sheet-familiar-abilities';

const registry = new ContentRegistry();

registry.register(playerCoreClasses());

registry.register(skillFixtures());

registry.register(
  new ContentPackBuilder()
    .withId('familiar-abilities')
    .withAction('amphibious', { familiarAbility: { type: 'familiar' } })
    .withAction('recall', {
      familiarAbility: { type: 'master' },
      frequency: { max: 1, per: 'day' },
    })
    .build(),
);

const character = new CharacterBuilder()
  .picking('class', playerCoreClassId('fighter'))
  .picking('familiar-ability:0', registryId('Recall'))
  .picking('familiar-ability:1', registryId('Amphibious'))
  .build();

function registryId(name: string): string {
  const entries = registry.packs.flatMap((pack) => pack.otherEntries);

  return String(entries.find((entry) => String(entry.name) === name)?.id);
}

const reads = { registry, character, spent: ResourcesSpentSchema.parse({}) };
const PIP = { name: 'Pip', active: true };

describe(familiarAbilityViews, () => {
  it('lists familiar abilities before master abilities', () => {
    const names = familiarAbilityViews(reads, PIP).map(({ name }) => name);

    expect(names).toStrictEqual(['Amphibious', 'Recall']);
  });

  it('labels a master ability with the familiar it comes from', () => {
    const views = familiarAbilityViews(reads, PIP);

    expect(views.map(({ source }) => source)).toStrictEqual([undefined, 'Pip']);
  });

  it('shows the uses left of an ability with a frequency', () => {
    const recall = familiarAbilityViews(reads, PIP).find(({ name }) => name === 'Recall');

    expect(recall?.uses).toMatchObject({ current: 1, max: 1, recharge: 'day' });
  });

  it('counts a spent use', () => {
    const recall = familiarAbilityViews(reads, PIP).find(({ name }) => name === 'Recall');
    const key = recall?.uses?.key;
    const spent = ResourcesSpentSchema.parse({ uses: { [String(key)]: 1 } });
    const after = familiarAbilityViews({ ...reads, spent }, PIP).find(({ name }) => name === 'Recall');

    expect(after?.uses?.current).toBe(0);
  });

  it('hides master abilities while the familiar is not active', () => {
    const names = familiarAbilityViews(reads, { name: 'Pip', active: false }).map(({ name }) => name);

    expect(names).toStrictEqual(['Amphibious']);
  });
});
