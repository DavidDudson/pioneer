import { CharacterBuilder } from '@pioneer/character/domain/testing';
import { EffectChange, EffectMode } from '@pioneer/rules/engine';
import { ContentRegistry } from '@pioneer/rules/rule-elements';
import type { ContentEntry } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder } from '@pioneer/rules/rule-elements/testing';
import { ContentKind } from '@pioneer/rules/sdk';
import { PLAYER_CORE_PROFICIENCY_BONUS } from '@pioneer/rules/sdk/testing';
import { describe, expect, it } from 'vitest';

import { sheetEntryEffects } from './sheet-entry-effects';

const pack = new ContentPackBuilder().withId('player-core').withProficiencyBonus(PLAYER_CORE_PROFICIENCY_BONUS);

pack.withItem(ContentKind.Sense, 'darkvision', { acuity: 'precise', unlimitedRange: true });

pack.withItem(ContentKind.Trait, 'cold-iron', { appliesTo: [ContentKind.Equipment] });

pack.withItem(ContentKind.Trait, 'holy', { appliesTo: [ContentKind.Equipment] });

const darkvision = pack.idOf(ContentKind.Sense, 'darkvision');

/** A charm that gives darkvision and resistance 5 to physical damage, except from cold iron and from silver. */
function charm(exceptions: ReadonlyArray<string>): ContentEntry {
  const built = new ContentPackBuilder().withId('player-core');
  built.withMagicItem(ContentKind.Equipment, 'night-charm', {
    data: { bulk: 'light', usage: { type: 'worn', slot: 'necklace' } },
    rules: [
      { key: 'Sense', sense: darkvision },
      { key: 'Resistance', type: ['physical'], value: 5, exceptions },
    ],
  });
  const entry = built.build().otherEntries.find(({ slug }) => slug.endsWith('night-charm'));

  if (entry === undefined) {
    throw new Error('The fixture charm is missing.');
  }

  return entry;
}

/** A charm that gives the holy trait and takes the unholy one, which the vocabulary does not name. */
function blessing(): ContentEntry {
  const built = new ContentPackBuilder().withId('player-core');
  built.withMagicItem(ContentKind.Equipment, 'blessing-charm', {
    data: { bulk: 'light', usage: { type: 'worn', slot: 'necklace' } },
    rules: [{ key: 'ActorTraits', add: ['holy'], remove: ['unholy'] }],
  });
  const entry = built.build().otherEntries.find(({ slug }) => slug.endsWith('blessing-charm'));

  if (entry === undefined) {
    throw new Error('The fixture blessing is missing.');
  }

  return entry;
}

const registry = new ContentRegistry();

registry.register(pack.build());

/** A charm whose +1 item bonus to Perception an adjustment of its own raises by 2, and the registry that holds it. */
interface AdjustedCharm {
  readonly entry: ContentEntry;
  readonly own: ContentRegistry;
}

function adjustedCharm(): AdjustedCharm {
  const built = new ContentPackBuilder()
    .withId('player-core')
    .withProficiencyBonus(PLAYER_CORE_PROFICIENCY_BONUS)
    .withStatistic('perception');

  built.withMagicItem(ContentKind.Equipment, 'keen-charm', {
    data: { bulk: 'light', usage: { type: 'worn', slot: 'necklace' } },
    rules: [
      { key: 'FlatModifier', selectors: ['perception'], type: 'item', value: 1, slug: 'keen' },
      { key: 'AdjustModifier', selectors: ['perception'], slug: 'keen', mode: 'add', value: 2 },
    ],
  });

  const content = built.build();
  const entry = content.otherEntries.find(({ slug }) => slug.endsWith('keen-charm'));

  if (entry === undefined) {
    throw new Error('The fixture charm is missing.');
  }

  const own = new ContentRegistry();
  own.register(content);

  const found: AdjustedCharm = { entry, own };

  return found;
}

describe('adjusted lines', () => {
  const { entry: charmEntry, own } = adjustedCharm();

  const lines = sheetEntryEffects(own, new CharacterBuilder().build(), {
    entry: charmEntry,
    mode: EffectMode.WouldApply,
  });

  it('names the entry whose adjustment changed a bonus, once', () => {
    const bonus = lines.find(({ line }) => line.change === EffectChange.Bonus);
    expect(bonus?.adjusters).toStrictEqual([charmEntry.name]);
  });

  it('names a self-adjusting entry the sheet registry does not hold', () => {
    const bare = new ContentRegistry();

    bare.register(
      new ContentPackBuilder()
        .withId('player-core')
        .withProficiencyBonus(PLAYER_CORE_PROFICIENCY_BONUS)
        .withStatistic('perception')
        .build(),
    );

    const fetched = sheetEntryEffects(bare, new CharacterBuilder().build(), {
      entry: charmEntry,
      mode: EffectMode.WouldApply,
    });

    expect(fetched.find(({ line }) => line.change === EffectChange.Bonus)?.adjusters).toStrictEqual([charmEntry.name]);
  });

  it('names no adjuster on a line nothing adjusted', () => {
    const plain = sheetEntryEffects(registry, new CharacterBuilder().build(), {
      entry: charm([]),
      mode: EffectMode.WouldApply,
    });

    expect(plain.some(({ adjusters }) => adjusters !== undefined)).toBe(false);
  });
});

describe(sheetEntryEffects, () => {
  const effects = sheetEntryEffects(registry, new CharacterBuilder().build(), {
    entry: charm(['cold-iron', 'silver']),
    mode: EffectMode.WouldApply,
  });

  it('names a sense by its entry', () => {
    const sense = effects.find(({ line }) => line.change === EffectChange.Sense);
    expect(sense?.sense).toBe('Darkvision');
  });

  it('names the exceptions the vocabulary names, and keeps the slug of one it does not', () => {
    const resistance = effects.find(({ line }) => line.change === EffectChange.Resistance);
    expect(resistance?.exceptions).toStrictEqual(['Cold-iron', 'silver']);
  });

  it('names the traits an entry gives and takes, as the vocabulary names them or by their slug', () => {
    const [traits] = sheetEntryEffects(registry, new CharacterBuilder().build(), {
      entry: blessing(),
      mode: EffectMode.WouldApply,
    });

    expect(traits?.line.change).toBe(EffectChange.ActorTraits);
    expect(traits?.added).toStrictEqual(['Holy']);
    expect(traits?.removed).toStrictEqual(['unholy']);
  });
});
