import { ResourcesSpentSchema } from '@pioneer/character/domain';
import {
  CharacterBuilder,
  playerCoreClasses,
  playerCoreClassId,
  skillFixtures,
} from '@pioneer/character/domain/testing';
import { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder } from '@pioneer/rules/rule-elements/testing';
import { ContentId } from '@pioneer/rules/sdk';
import type { FamiliarAbilityView } from '@pioneer/rules/ui';
import { describe, expect, it } from 'vitest';

import { familiarAbilityViews } from './sheet-familiar-abilities';

const registry = new ContentRegistry();

registry.register(playerCoreClasses());

registry.register(skillFixtures());

registry.register(
  new ContentPackBuilder()
    .withId('familiar-abilities')
    .withAction('amphibious', { familiarAbility: { type: 'familiar' } })
    .withAction('share-senses', { familiarAbility: { type: 'master' } })
    .withAction('spell-delivery', { familiarAbility: { type: 'master' } })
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
const PIP = { name: 'Pip', active: true, senses: ['low-light-vision' as const] };

function through(name: string): Array<FamiliarAbilityView> {
  const sharing = new CharacterBuilder()
    .picking('class', playerCoreClassId('fighter'))
    .picking('familiar-ability:0', registryId(name))
    .build();

  return familiarAbilityViews({ ...reads, character: sharing }, PIP);
}

describe(familiarAbilityViews, () => {
  it('lists familiar abilities before master abilities', () => {
    const names = familiarAbilityViews(reads, PIP).map(({ name }) => name);

    expect(names).toStrictEqual(['Amphibious', 'Recall']);
  });

  it('adds the ability a fed morsel gave, once', () => {
    const fed = ContentId.parse(registryId('Amphibious'));
    const given = { registry, character, spent: ResourcesSpentSchema.parse({}) };
    const bare = new CharacterBuilder().picking('class', playerCoreClassId('fighter')).build();

    expect(familiarAbilityViews({ ...given, character: bare }, { ...PIP, fed }).map(({ name }) => name)).toStrictEqual([
      'Amphibious',
    ]);

    expect(familiarAbilityViews(given, { ...PIP, fed }).map(({ name }) => name)).toStrictEqual([
      'Amphibious',
      'Recall',
    ]);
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

  it('lends the familiar senses through Share Senses', () => {
    const [view] = through('Share-senses');

    expect(view?.through).toStrictEqual({ kind: 'senses', senses: ['low-light-vision'] });
  });

  it('says Spell Delivery carries touch spells through the familiar', () => {
    const [view] = through('Spell-delivery');

    expect(view?.through).toStrictEqual({ kind: 'delivery' });
  });

  it('leaves other abilities without a through note', () => {
    expect(familiarAbilityViews(reads, PIP).map(({ through: note }) => note)).toStrictEqual([undefined, undefined]);
  });

  it('hides master abilities while the familiar is not active', () => {
    const names = familiarAbilityViews(reads, { ...PIP, active: false }).map(({ name }) => name);

    expect(names).toStrictEqual(['Amphibious']);
  });
});
