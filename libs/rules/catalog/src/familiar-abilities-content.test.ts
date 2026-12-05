import { describe, expect, test } from 'bun:test';

import { ActionCategory, ContentKind, familiarAbilityOf, FamiliarAbilityType } from '@pioneer/rules/sdk';
import type { ActionData, EntrySlug } from '@pioneer/rules/sdk';

import { contentCatalog } from './index';

interface LoadedAction {
  readonly pack: string;
  readonly slug: EntrySlug;
  readonly data: ActionData;
}

const packs = await Promise.all(contentCatalog.map(async (loader) => loader.load()));

const ACTIONS: ReadonlyArray<LoadedAction> = packs.flatMap((pack) =>
  pack.otherEntries.flatMap((entry) =>
    entry.kind === ContentKind.Action ? [{ pack: String(entry.pack), slug: entry.slug, data: entry.data }] : [],
  ),
);

const FAMILIAR_ACTIONS = ACTIONS.filter(({ data }) => data.category === ActionCategory.Familiar);

describe('familiar and master abilities in content', () => {
  test('there are abilities to classify', () => {
    expect(FAMILIAR_ACTIONS.length).toBeGreaterThan(90);
  });

  test('every familiar-category action says which list it is picked from, as the curated list does', () => {
    const wrong = FAMILIAR_ACTIONS.values()
      .filter(({ slug, data }) => data.familiarAbility?.type !== familiarAbilityOf(slug).type)
      .map(({ pack, slug }) => `${pack}/${slug}`)
      .toArray();

    expect(wrong).toEqual([]);
  });

  test('no other action is marked', () => {
    const marked = ACTIONS.filter(
      ({ data }) => data.category !== ActionCategory.Familiar && data.familiarAbility !== undefined,
    );

    expect(marked).toEqual([]);
  });

  test('the master abilities Player Core prints are masters', () => {
    const masters = FAMILIAR_ACTIONS.values()
      .filter(({ data }) => data.familiarAbility?.type === FamiliarAbilityType.Master)
      .map(({ slug }) => String(slug))
      .toArray();

    expect(masters).toEqual(
      expect.arrayContaining(['action:cantrip-connection', 'action:familiar-focus', 'action:spell-battery']),
    );
  });
});
