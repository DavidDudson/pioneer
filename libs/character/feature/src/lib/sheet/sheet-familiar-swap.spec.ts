import { ResourcesSpentSchema, slotContent, withCompanions } from '@pioneer/character/domain';
import {
  CharacterBuilder,
  playerCoreClasses,
  playerCoreClassId,
  skillFixtures,
} from '@pioneer/character/domain/testing';
import { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder } from '@pioneer/rules/rule-elements/testing';
import { CompanionKind, FamiliarKind } from '@pioneer/rules/sdk';
import { CORE_NAMESPACES } from '@pioneer/rules/sdk/testing';
import { describe, expect, it } from 'vitest';

import { familiarSwapRead } from './sheet-familiar-swap';
import type { FamiliarSwapRead } from './sheet-familiar-swap';

function registryWith(frequency: boolean): ContentRegistry {
  const registry = new ContentRegistry();
  registry.register(playerCoreClasses());
  registry.register(skillFixtures());

  const versatile = frequency
    ? { familiarAbility: { type: 'familiar' }, frequency: { max: 1, per: 'day' } }
    : { familiarAbility: { type: 'familiar' } };

  registry.register(
    new ContentPackBuilder()
      .withId('familiar-abilities')
      .withAction('versatile-form', versatile)
      .withAction('amphibious', { familiarAbility: { type: 'familiar' } })
      .withAction('lifelink', { familiarAbility: { type: 'master' } })
      .build(),
  );

  return registry;
}

/** What a read of the sheet varies by: whether the ability has a use count, how many are spent and the familiar's kind. */
interface ReadOptions {
  readonly frequency?: boolean;
  readonly spent?: number;
  readonly kind?: FamiliarKind | undefined;
}

function read(options: ReadOptions = {}): FamiliarSwapRead {
  const registry = registryWith(options.frequency ?? true);
  const entries = registry.packs.flatMap((pack) => pack.otherEntries);
  const idOf = (name: string): string => String(entries.find((entry) => String(entry.name) === name)?.id);

  const character = new CharacterBuilder()
    .picking('class', playerCoreClassId('fighter'))
    .picking('familiar-ability:0', idOf('Versatile-form'))
    .picking('familiar-ability:1', idOf('Amphibious'))
    .build();

  const content = withCompanions({ ...slotContent(registry), namespaces: CORE_NAMESPACES }, [CompanionKind.Familiar]);
  const fresh = familiarSwapRead({ registry, character, spent: ResourcesSpentSchema.parse({}) }, content, options.kind);
  const spent = ResourcesSpentSchema.parse({ uses: { [String(fresh.use)]: options.spent ?? 0 } });

  return familiarSwapRead({ registry, character, spent }, content, options.kind);
}

describe(familiarSwapRead, () => {
  it('offers the other ability to change, to what a daily pick offers', () => {
    const { swaps, spent } = read({ kind: FamiliarKind.Construct });

    expect(swaps.map(({ name, rows }) => [name, rows.map((row) => row.name)])).toStrictEqual([
      ['Amphibious', ['Lifelink']],
    ]);
    expect(spent).toBe(false);
  });

  it('says the day’s change is used once its use is spent', () => {
    expect(read({ spent: 1 }).spent).toBe(true);
  });

  it('offers nothing to a familiar that is not a construct', () => {
    expect(read({ kind: FamiliarKind.Animal }).swaps).toStrictEqual([]);
  });

  it('offers nothing while Versatile Form has no use count to spend', () => {
    expect(read({ frequency: false }).swaps).toStrictEqual([]);
  });
});
