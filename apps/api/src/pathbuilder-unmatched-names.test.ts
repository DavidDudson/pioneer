import { describe, expect, test } from 'bun:test';

import {
  InMemoryCharacterRepository,
  InMemoryCharacterVariantRepository,
  PathbuilderImportService,
} from '@pioneer/character/application';
import { ImportKind } from '@pioneer/interop/pathbuilder';
import type { PathbuilderFileJson } from '@pioneer/interop/pathbuilder';
import { briarRoseExport, mordredExport } from '@pioneer/interop/pathbuilder/testing';
import { contentCatalog } from '@pioneer/rules/catalog';
import { ContentRegistry } from '@pioneer/rules/sdk';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';

/** Time for an import of an export over every official pack. */
const LOAD_TIMEOUT_MS = 60_000;

interface UnmatchedGroup {
  readonly kind: ImportKind;
  readonly names: ReadonlyArray<string>;
}

const registry = new ContentRegistry();

await Promise.all(contentCatalog.map(async (loader) => registry.load(loader)));

const service = new PathbuilderImportService(
  {
    characters: new InMemoryCharacterRepository(),
    content: { registry: async (): Promise<ContentRegistry> => registry },
    variants: new InMemoryCharacterVariantRepository(),
  },
  fixedClock('2026-10-16T10:00:00Z'),
);

async function unmatchedOf(exported: PathbuilderFileJson): Promise<ReadonlyArray<UnmatchedGroup>> {
  const { report } = await service.importPathbuilder(UserId.parse(newId()), exported);

  return report.unmatched.map((group) => ({ kind: group.kind, names: group.names.map(({ name }) => name) }));
}

/**
 * What is left unmatched once pre-remaster names resolve (`legacy-*-names.ts`): no Archives of Nethys rename covers
 * these. They are the player's own items and homebrew, class features no pack carries yet, and spells and a language
 * the packs lack.
 */
describe('Pathbuilder names no rename covers', () => {
  test(
    'Briar Rose keeps only names no rename covers',
    async () => {
      expect(await unmatchedOf(briarRoseExport)).toStrictEqual([
        { kind: ImportKind.Feat, names: ['Cognitive Crossover'] },
        {
          kind: ImportKind.ClassFeature,
          names: [
            'Animist Spellcasting',
            'Apparition Spellcasting',
            'Vessel Spells',
            'Song of Invocation (1st)',
            'Primary Apparition',
            'Second Apparition',
            'Anathema',
            'Forest',
            'Nature',
            'Religion',
            'Dancing Invocation (9th)',
            'Dream Message',
          ],
        },
        {
          kind: ImportKind.Item,
          names: [
            'Aeon Stone (Azure Briolette)',
            'The Bracers of the Elements',
            'Coin I cant get rid of',
            'Private Workshop',
            'Flowers from the Garden of Father Time',
            'Arrow Trinket from Camelot people',
            'White Rose',
          ],
        },
        { kind: ImportKind.Language, names: ['Wildsong'] },
      ]);
    },
    LOAD_TIMEOUT_MS,
  );

  test(
    'Mordred keeps only names no rename covers',
    async () => {
      expect(await unmatchedOf(mordredExport)).toStrictEqual([
        {
          kind: ImportKind.ClassFeature,
          names: [
            'Deity Skill',
            'Anathema',
            'Sanctification',
            'Redemption Cause (Holy)',
            'Holy Aura',
            'Lay on Hands',
            'Battle Mystery',
            'Domain: Fate',
            'Athletics',
            'Intimidation',
            'Survival',
            'Cursed Bluebird',
            'Diplomacy',
          ],
        },
        {
          kind: ImportKind.Spell,
          names: [
            'Celestial Accord',
            'Eyes in the Sky (Scrying Ripples)',
            "Fate's Travels",
            'Radiant Heart of Devotion',
            "God Caller's Defense",
            'Friendfetch',
          ],
        },
        {
          kind: ImportKind.Item,
          names: [
            'Stone of Encouragement',
            'Leather Journal with Screaming Face',
            "Mab and Titania's promise ring",
            'Raven Band',
            'Cadwallader Coin',
            'Armour of the Green Knight',
            'Fleet Feathers of the Phoenix',
            'Scabbard of Caliburn',
            'Scabbard of Caledfwlch? Excalibur?',
            'Changeling Brand Ring',
            'Fist',
          ],
        },
      ]);
    },
    LOAD_TIMEOUT_MS,
  );
});
