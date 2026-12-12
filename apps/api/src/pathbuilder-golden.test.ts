import { describe, expect, test } from 'bun:test';

import {
  InMemoryCharacterRepository,
  InMemoryCharacterVariantRepository,
  PathbuilderImportService,
} from '@pioneer/character/application';
import { ImportKind, UnmatchedReason } from '@pioneer/interop/pathbuilder';
import type {
  Discrepancy,
  PathbuilderFileJson,
  PathbuilderImportResponse,
  SpellGap,
} from '@pioneer/interop/pathbuilder';
import { briarRoseExport, mordredExport } from '@pioneer/interop/pathbuilder/testing';
import { contentCatalog } from '@pioneer/rules/catalog/official-packs';
import { ChoiceValue, ContentRegistry, SlotKey } from '@pioneer/rules/sdk';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';

/** Time for the first import of an export over every official pack; later tests reuse it. */
const LOAD_TIMEOUT_MS = 60_000;

/** Every total and rank the engine derives for Mordred: AC, Hit Points, Speed, the ranks (saves, skills, armor, weapons, casting), DCs and the spell slots of the caster it pairs with. */
const COMPARED = 66;

/** Briar Rose's too, and the DC of her Dream Magic, which her Free Archetype feat now places. */
const COMPARED_BRIAR = 78;

const registry = new ContentRegistry();

await Promise.all(contentCatalog.map(async (loader) => registry.load(loader)));

const actor = UserId.parse(newId());

const service = new PathbuilderImportService(
  {
    characters: new InMemoryCharacterRepository(),
    content: { registry: async (): Promise<ContentRegistry> => registry },
    variants: new InMemoryCharacterVariantRepository(),
  },
  fixedClock('2026-10-16T10:00:00Z'),
);

const imports = new Map<PathbuilderFileJson, Promise<PathbuilderImportResponse>>();

/** Imports an export once; the tests only read the result, so they share it (an import over the packs takes tens of seconds). */
const imported = async (exported: PathbuilderFileJson): Promise<PathbuilderImportResponse> => {
  const cached = imports.get(exported);

  if (cached !== undefined) {
    return cached;
  }

  const pending = service.importPathbuilder(actor, exported);
  imports.set(exported, pending);

  return pending;
};

/**
 * Pathbuilder's own exports imported over the official packs: what the engine derives that Pathbuilder computed
 * differently (#312). Pins the differences as they stand, so a change to the rules or the import shows up here.
 */
const summary = (differences: ReadonlyArray<Discrepancy>): Array<string> =>
  differences.map(
    ({ selector, pathbuilder, pioneer }) => `${selector}: Pathbuilder ${pathbuilder}, Pioneer ${pioneer}`,
  );

/**
 * Pathbuilder's own exports imported over the official packs: what the engine derives that Pathbuilder computed
 * differently (#312). Pins the differences as they stand, so a change to the rules or the import shows up here.
 */
describe('Pathbuilder exports over the official packs', () => {
  test(
    'Briar Rose differs in the skill ranks her build does not reach',
    async () => {
      const { report } = await imported(briarRoseExport);
      expect(report.discrepancies.compared).toBe(COMPARED_BRIAR);
      /**
       * Skills: the import enables Automatic Bonus Progression (her export lists Potency Bonus mods), whose skill item bonus the content gives to every skill; Pathbuilder lists it on the skills the player chose, so the rest read 2 high.
       * Skill ranks: Pathbuilder gives a dual class the sum of both classes' additional skills and both classes' skill increases; the Gamemastery Guide (p.192) gives the larger number of additional skills and an increase once per level, which Pioneer follows (#2905). Taking Pathbuilder's way closes 6 of the 13 gaps (not Nature and Religion master, Performance, Society and Thievery trained, Fortune-Telling and Herbalism expert); the cause of those 7 is not found.
       * Dream Magic DC: accepted, not a bug. Pioneer has one spellcasting rank for every tradition (ADR-0040, as Foundry's pf2e keeps it), so the DC reads that one rank (30); Pathbuilder computes it differently (28).
       */
      expect(summary(report.discrepancies.differences)).toStrictEqual([
        'skill:acrobatics: Pathbuilder 16, Pioneer 18',
        'skill:arcana: Pathbuilder 18, Pioneer 20',
        'skill:athletics: Pathbuilder 0, Pioneer 2',
        'skill:crafting: Pathbuilder 16, Pioneer 18',
        'skill:deception: Pathbuilder 0, Pioneer 2',
        'skill:intimidation: Pathbuilder 13, Pioneer 15',
        'skill:medicine: Pathbuilder 18, Pioneer 7',
        'skill:nature: Pathbuilder 24, Pioneer 22',
        'skill:occultism: Pathbuilder 18, Pioneer 20',
        'skill:performance: Pathbuilder 13, Pioneer 2',
        'skill:religion: Pathbuilder 23, Pioneer 22',
        'skill:society: Pathbuilder 16, Pioneer 5',
        'skill:stealth: Pathbuilder 16, Pioneer 18',
        'skill:survival: Pathbuilder 18, Pioneer 20',
        'skill:thievery: Pathbuilder 16, Pioneer 5',
        'spell-dc:dream-magic: Pathbuilder 28, Pioneer 30',
        'skill:diplomacy: Pathbuilder expert, Pioneer trained',
        'skill:medicine: Pathbuilder trained, Pioneer untrained',
        'skill:nature: Pathbuilder master, Pioneer expert',
        'skill:performance: Pathbuilder trained, Pioneer untrained',
        'skill:religion: Pathbuilder master, Pioneer expert',
        'skill:society: Pathbuilder trained, Pioneer untrained',
        'skill:thievery: Pathbuilder trained, Pioneer untrained',
      ]);
    },
    LOAD_TIMEOUT_MS,
  );

  test(
    'Mordred differs in the class DC and the skill ranks his build does not reach',
    async () => {
      const { report } = await imported(mordredExport);
      expect(report.discrepancies.compared).toBe(COMPARED);
      /**
       * Class DC: accepted. Champion Expertise raises the champion class DC to expert (Player Core 2), so Pioneer's 30 follows the rules; Pathbuilder keeps it trained (28).
       * Champion focus spell DC: agrees now that the repeated gradual Cha boost keeps its slot (#2782).
       * Skill ranks: all 7 gaps are Pathbuilder's dual class giving the sum of the two classes' additional skills (5 against 3) and both classes' skill increases (10 against 5), where the Gamemastery Guide (p.192) gives the larger number and one increase per level, as Pioneer does (#2905). Taking Pathbuilder's way closes every one.
       * Skills: as for Briar Rose, the Automatic Bonus Progression the import now enables gives its skill item bonus to every skill, not the ones the player chose. Perception and the Fortitude and Will saves now agree.
       */
      /** AC: he carries 17.8 Bulk (two suits of Full Plate, three swords and axes, two Healer's Toolkits) against a limit of 9 (5 + Str 4); Pathbuilder does not track Bulk, so the import enables No Encumbrance and AC, Reflex and the Dexterity skills match. */
      expect(summary(report.discrepancies.differences)).toStrictEqual([
        'skill:acrobatics: Pathbuilder 0, Pioneer 2',
        'skill:arcana: Pathbuilder 15, Pioneer 17',
        'skill:athletics: Pathbuilder 23, Pioneer 24',
        'skill:crafting: Pathbuilder 15, Pioneer 17',
        'skill:deception: Pathbuilder 20, Pioneer 22',
        'skill:diplomacy: Pathbuilder 27, Pioneer 24',
        'skill:medicine: Pathbuilder 17, Pioneer 19',
        'skill:nature: Pathbuilder 17, Pioneer 19',
        'skill:performance: Pathbuilder 20, Pioneer 8',
        'skill:religion: Pathbuilder 19, Pioneer 21',
        'skill:society: Pathbuilder 1, Pioneer 3',
        'skill:stealth: Pathbuilder 0, Pioneer 2',
        'skill:survival: Pathbuilder 17, Pioneer 5',
        'skill:thievery: Pathbuilder 0, Pioneer 2',
        'class-dc: Pathbuilder 28, Pioneer 30',
        'class-dc: Pathbuilder trained, Pioneer expert',
        'skill:diplomacy: Pathbuilder master, Pioneer expert',
        'skill:intimidation: Pathbuilder expert, Pioneer trained',
        'skill:occultism: Pathbuilder expert, Pioneer trained',
        'skill:performance: Pathbuilder trained, Pioneer untrained',
        'skill:survival: Pathbuilder trained, Pioneer untrained',
      ]);
    },
    LOAD_TIMEOUT_MS,
  );
});

/** Plant Empathy, which Voice of Nature offers, and Break Curse, a skill feat taken in a general slot. */
const BRIAR_PLACED = ['8f39d3b1-bedb-5ed6-8fc1-f43753c4f8ad', '36f19b8e-8242-5707-9cbb-5785601e83e5'];

/**
 * Fey Influence and Fey Ascension, Universal Ancestry feats taken in a human's ancestry slots.
 * Shield Warden, which Knight Vigilant lists as an additional feat, is not here: since the Knights of Lastwall pack
 * (#2545) the export's Emissary of Peace resolves to a Lastwall archetype feat and takes that Free Archetype slot.
 */
const MORDRED_PLACED = ['2a081489-546b-5c7d-8df0-9d1c77ec1fb0', '7cf63233-3636-5cdc-bd75-e068057a2ee2'];

describe('Pathbuilder feats over the official packs', () => {
  test(
    'Briar Rose places the Voice of Nature feat and the skill feat in her general slot',
    async () => {
      const { character } = await imported(briarRoseExport);
      const picked = new Set<unknown>(Object.values(character.document.build.choices));
      expect(BRIAR_PLACED.filter((id) => !picked.has(id))).toStrictEqual([]);
    },
    LOAD_TIMEOUT_MS,
  );

  test(
    'Mordred places the Universal Ancestry feats and the feat his archetype lists as its own',
    async () => {
      const { character } = await imported(mordredExport);
      const picked = new Set<unknown>(Object.values(character.document.build.choices));
      expect(MORDRED_PLACED.filter((id) => !picked.has(id))).toStrictEqual([]);
    },
    LOAD_TIMEOUT_MS,
  );
});

describe('Pathbuilder gradual attribute boosts over the official packs', () => {
  test(
    "Mordred's boosts sit in the slot of the level each was taken at, under the Gradual Attribute Boosts variant",
    async () => {
      const { character, report } = await imported(mordredExport);
      const { choices } = character.document.build;
      const picked = [2, 3, 4, 7, 10, 12].map((level) => choices[SlotKey.parse(`boost:${level}:free:0`)]);
      expect<ReadonlyArray<ChoiceValue | undefined>>(picked).toStrictEqual(
        ['wis', 'cha', 'cha', 'con', 'str', 'cha'].map((attribute) => ChoiceValue.parse(attribute)),
      );
      // The Charisma repeated at 4th level stays, flagged as a repeat, so his modifier is Pathbuilder's.
      expect(report.unplacedBoosts).toStrictEqual([]);
      expect(report.modifierDifferences).toStrictEqual([]);
    },
    LOAD_TIMEOUT_MS,
  );
});

/** The apparitions an Animist attuned: the choices of the Apparition Attunement, Third and Fourth Apparition features. */
const APPARITION_FEATURES = [
  '93bc5ba2-a91c-58cd-ab7c-60740f4cfd50',
  '087216d4-255a-5970-9bc9-7c9b16b6d52c',
  '9be3a96d-e04c-54cb-9e34-47cdb2c70644',
];

/** Pathbuilder names no apparition, so the import infers them from the Lores the export lists (ADR-0092). */
describe('Pathbuilder apparitions over the official packs', () => {
  test(
    'Briar Rose attunes Crafter in the Vault, Reveler in Lost Glee and Custodian of Groves and Gardens from her Lores, and her Lores take no skill slot',
    async () => {
      const { character } = await imported(briarRoseExport);
      const { choices, lores } = character.document.build;

      const attuned = Object.entries(choices).filter(([key]) =>
        APPARITION_FEATURES.some((feature) => key.startsWith(feature)),
      );

      const picked = (slot: string): string | undefined =>
        attuned.map(([key, apparition]) => [key, String(apparition)]).find(([key]) => key === slot)?.[1];

      const crafter = '9cf8b886-517e-5ff6-ad19-d395ff3997af';

      expect(picked(`${APPARITION_FEATURES[0]}:0`)).toBe(crafter);
      expect(picked(`${APPARITION_FEATURES[0]}:4`)).toBe(crafter);
      expect(attuned.map(([, apparition]) => String(apparition)).toSorted()).toStrictEqual(
        [
          '9cf8b886-517e-5ff6-ad19-d395ff3997af',
          '9cf8b886-517e-5ff6-ad19-d395ff3997af',
          'a3776931-4836-50b8-a526-457a38660c73',
          'd4776236-082c-5d5b-9609-47b9c523a33f',
        ].toSorted(),
      );
      // Only Enchantment, which no apparition trains, is a custom Lore taking skill slots.
      expect(Object.keys(lores)).toStrictEqual(['enchantment']);
    },
    LOAD_TIMEOUT_MS,
  );
});

/** Gaps by caster and reason: `Oracle no-slot: 1`. */
const gapSummary = (gaps: ReadonlyArray<SpellGap>): Array<string> =>
  Object.entries(Object.groupBy(gaps, ({ caster, reason }) => `${caster} ${reason}`)).map(
    ([key, group]) => `${key}: ${group?.length ?? 0}`,
  );

/** The slots a character's picks fill with spells: prepared and repertoire slots only. */
const spellPickCount = (choices: Readonly<Record<SlotKey, ChoiceValue>>): number =>
  Object.keys(choices).filter((key) => key.startsWith('prepared:') || key.startsWith('repertoire:')).length;

/**
 * Pathbuilder's spells over the official packs (#311): the casters the character has an entry for fill its slots,
 * and what no slot took is a gap. A caster the build lacks (an archetype, a class not carried over) leaves its spells
 * as gaps; an innate caster's feat grants its spells, so only a feat the import does not place leaves them as gaps. Focus spells are compared, not placed.
 */
describe('Pathbuilder spells over the official packs', () => {
  test(
    "Briar Rose's Druid fills its prepared slots; the Animist and the innate casters whose feats are not placed have no entry; Vigilant Goloma's cantrip is granted",
    async () => {
      const { character, report } = await imported(briarRoseExport);
      expect(spellPickCount(character.document.build.choices)).toBe(35);
      expect(gapSummary(report.spellGaps)).toStrictEqual(['occult wis focus no-entry: 3']);
    },
    LOAD_TIMEOUT_MS,
  );

  test(
    "Mordred's Oracle fills its repertoire; the archetype caster's spells take its slots; Lay on Hands and Read Fate are not granted",
    async () => {
      const { character, report } = await imported(mordredExport);
      expect(spellPickCount(character.document.build.choices)).toBe(27);
      expect(gapSummary(report.spellGaps)).toStrictEqual([
        // Pathbuilder lists one more Oracle spell than the repertoire has slots at some ranks: Stabilize and Manifestation of Spirits find none.
        // A spell a mystery or bloodline already grants is held, not a gap.
        'Oracle no-slot: 2',
        // Lay on Hands: Devotion Spells offers it only with a deity whose font heals, and his export has "Not set".
        // Read Fate: the Deity's Domain feat has no rules in the content yet, and a domain comes from a deity too.
        // The legacy Core Rulebook feat Lasting Doubt now fills his Champion Feat 12 slot, so the Blessed One Dedication is not taken.
        'divine cha focus not-granted: 2',
      ]);
    },
    LOAD_TIMEOUT_MS,
  );
});

describe('Pathbuilder item names over the official packs', () => {
  test(
    "Mordred's Healer's Tools, the legacy name of Healer's Toolkit, matches the item",
    async () => {
      const { report } = await imported(mordredExport);

      const unmatched = report.unmatched
        .filter((group) => group.kind === ImportKind.Item)
        .flatMap((group) => group.names.map(({ name }) => name));

      expect(unmatched).not.toContain("Healer's Tools");
    },
    LOAD_TIMEOUT_MS,
  );

  test(
    'a graded or parenthesised variant of a loaded item matches it',
    async () => {
      const reports = await Promise.all([briarRoseExport, mordredExport].map(async (exported) => imported(exported)));

      const unmatched = reports.flatMap(({ report }) =>
        report.unmatched
          .filter((group) => group.kind === ImportKind.Item)
          .flatMap((group) => group.names.map(({ name }) => name)),
      );

      const variants = new Set([
        "Staff of Nature's Vengeance (Greater)",
        'Rope of Climbing (Lesser)',
        'Feather Token (Bird)',
        'Feather Token (Holly Bush)',
      ]);

      expect(unmatched.filter((name) => variants.has(name))).toStrictEqual([]);
    },
    LOAD_TIMEOUT_MS,
  );

  test(
    'Aeon Stone (Azure Briolette), published only in the Pathfinder Society Guide and Cradle of Quartz, is not loaded',
    async () => {
      const { report } = await imported(briarRoseExport);

      const items = report.unmatched.find((group) => group.kind === ImportKind.Item)?.names ?? [];

      expect(
        items.filter(({ name }) => name.startsWith('Aeon Stone')).map(({ name, reason }) => [String(name), reason]),
      ).toStrictEqual([['Aeon Stone (Azure Briolette)', UnmatchedReason.Unmatched]]);
    },
    LOAD_TIMEOUT_MS,
  );
});
