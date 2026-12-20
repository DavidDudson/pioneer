import { effect, inject } from '@angular/core';
import type { CharacterPacks, CharacterVariantRules } from '@pioneer/character/domain';
import { ContentLoader } from '@pioneer/rules/data-access';
import { putUnsupportedPacks } from '@pioneer/rules/rule-elements';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentKind } from '@pioneer/rules/sdk';
import type { ContentPackId, VariantRuleId } from '@pioneer/rules/sdk';
import { injectQuery } from '@tanstack/angular-query-experimental';
import type { CreateQueryResult } from '@tanstack/angular-query-experimental';

import { CharacterCompanionStore } from './character-companion-store';
import { CharacterPackStore } from './character-pack-store';
import { CharacterStore } from './character-store';
import { CharacterVariantStore } from './character-variant-store';
import { companionReadsOf, NO_COMPANION_READS, putCompanionsInForce } from './registry-companions';
import { putVariantsInForce } from './registry-variants';
import { SheetContentGate } from './sheet-content-gate';

/**
 * The kinds every character page's registry holds: ancestries, heritages and backgrounds for the options and the
 * engine, the ancestry features they grant, languages for the names an ancestry lists, senses for the names of what
 * the character perceives, backgrounds and classes for their boosts, classes and class features for the builder, deities for their picker and the options they set,
 * statistics for the sheet and traits for the names of the character's own. One list, so the pages share one query and the registry loads once a session.
 */
export const CHARACTER_CONTENT_KINDS: ReadonlyArray<ContentKind> = [
  ContentKind.Ancestry,
  ContentKind.AncestryFeature,
  ContentKind.Heritage,
  ContentKind.Language,
  ContentKind.Sense,
  ContentKind.Background,
  ContentKind.Class,
  ContentKind.ClassFeature,
  ContentKind.Deity,
  ContentKind.Statistic,
  ContentKind.Trait,
];

/**
 * TanStack query options for a registry of every official pack's entries of some kinds, and those of the homebrew packs
 * a character uses, loaded once a session. The registry also holds which variant rules are in force for the character
 * it was built for (`variantsInForce`), so the key names them.
 */
export interface ContentRegistryQuery {
  readonly queryKey: readonly [
    'content',
    'registry',
    ReadonlyArray<ContentKind>,
    ReadonlyArray<ContentPackId>,
    ReadonlyArray<ContentPackId>,
    ReadonlyArray<VariantRuleId>,
  ];
  readonly queryFn: () => Promise<ContentRegistry>;
  readonly staleTime: number;
}

/** The packs and variant rules a character's registry is built over. */
export interface CharacterContentSet {
  /** The homebrew packs the character uses. */
  readonly homebrew: ReadonlyArray<ContentPackId>;
  /** The homebrew packs it holds content from that are not in force: loaded so what it holds resolves, and flagged. */
  readonly unsupported: ReadonlyArray<ContentPackId>;
  /** The variant rules enabled for it. */
  readonly variants: ReadonlyArray<VariantRuleId>;
}

/** What a registry is built over, and whether the loader may prefetch the kinds likely to be read next. */
export interface ContentRegistryOptions extends CharacterContentSet {
  readonly prefetch?: boolean;
}

const NO_CONTENT: ContentRegistryOptions = { homebrew: [], unsupported: [], variants: [] };

/**
 * A registry of `kinds` from the content bundles, which `loader` keeps in the browser: only those kinds are fetched,
 * and a kind kept from an earlier visit needs no request. Homebrew packs come from the content the loader fetches for
 * the signed-in user, so they are never kept in the browser. The enabled variant rules are recorded on the registry.
 * `prefetch: false` is for a page that reads the kinds and goes no further: the list's filter names.
 */
export function contentRegistryQuery(
  loader: ContentLoader,
  kinds: ReadonlyArray<ContentKind>,
  { homebrew, unsupported, variants, prefetch = true }: ContentRegistryOptions = NO_CONTENT,
): ContentRegistryQuery {
  return {
    queryKey: [
      'content',
      'registry',
      kinds.toSorted(),
      homebrew.toSorted(),
      unsupported.toSorted(),
      variants.toSorted(),
    ],
    queryFn: async (): Promise<ContentRegistry> => {
      const registry = await loader.registry(kinds, [...homebrew, ...unsupported], prefetch);
      putUnsupportedPacks(registry, unsupported);
      putVariantsInForce(registry, variants);

      return registry;
    },
    staleTime: Number.POSITIVE_INFINITY,
  };
}

/** The homebrew packs a character uses: the ones in its pack list that are not official. */
export function homebrewOf(packs: CharacterPacks | undefined): ReadonlyArray<ContentPackId> {
  return (packs?.enabled ?? []).filter((pack) => !pack.official).map((pack) => pack.packId);
}

/** The homebrew packs a character holds content from that are not in force. */
function unsupportedOf(packs: CharacterPacks | undefined): ReadonlyArray<ContentPackId> {
  return (packs?.unsupported ?? []).map((pack) => pack.packId);
}

/** The variant rules enabled for a character: the ones in its list. */
function variantsOf(rules: CharacterVariantRules | undefined): ReadonlyArray<VariantRuleId> {
  return (rules?.enabled ?? []).map((rule) => rule.variantId);
}

/** Whether a registry is what the sheet's header waits on, or a section's, which the sheet's content gate holds back. */
export const ContentPriority = {
  /** The registry the engine reads: it loads at once. */
  Engine: 'engine',
  /** A section's registry: on the sheet it loads once the engine's has settled. */
  Section: 'section',
} as const;

export type ContentPriority = (typeof ContentPriority)[keyof typeof ContentPriority];

/**
 * The registry of `kinds` as a query, in an injection context: the loader and the query in one call. It loads only
 * while `enabled` says so, read reactively: the sheet loads the item kinds once a character has equipment. A `Section`
 * registry on the sheet also waits for the sheet's content gate to release. On the
 * sheet it holds the homebrew packs the character uses (its campaign's, else its own) and the variant rules enabled for
 * it, so its kinds include variant rules.
 */
export function injectContentRegistry(
  kinds: ReadonlyArray<ContentKind>,
  enabled: () => boolean = (): boolean => true,
  priority: ContentPriority = ContentPriority.Section,
): CreateQueryResult<ContentRegistry> {
  const loader = inject(ContentLoader);
  const gate = inject(SheetContentGate, { optional: true });
  const mayLoad = (): boolean => enabled() && (priority === ContentPriority.Engine || gate?.released() !== false);
  const packs = inject(CharacterPackStore, { optional: true });
  const variants = inject(CharacterVariantStore, { optional: true });
  const loaded = variants === null ? kinds : [...new Set([...kinds, ContentKind.VariantRule])];
  // The official content does not depend on the character: fetch it now, and the build joins it in flight.
  effect(() => {
    if (mayLoad()) {
      // oxlint-disable-next-line typescript/no-floating-promises -- warm catches every error, so it never rejects
      loader.warm(loaded);
    }
  });

  const companions = inject(CharacterCompanionStore, { optional: true });
  const characters = inject(CharacterStore, { optional: true });

  const query = injectQuery(() => {
    // Off the sheet nothing is homebrew and no variant rule is on. On it the registry waits for both lists.
    // It then builds once, over the right packs and variant rules.
    const listing = packs?.packs;
    const enabledVariants = variants?.rules;
    const waiting = listing?.isPending() === true || enabledVariants?.isPending() === true;

    const content = {
      homebrew: homebrewOf(listing?.data()),
      unsupported: unsupportedOf(listing?.data()),
      variants: variantsOf(enabledVariants?.data()),
    };

    return { ...contentRegistryQuery(loader, loaded, content), enabled: mayLoad() && !waiting };
  });

  // The companions change under a loaded registry, so they are recorded on it as they change.
  effect(() => {
    const registry = query.data();

    if (registry === undefined || companions === null) {
      return;
    }

    const held = companions.companions.data()?.companions;
    const play = characters?.selected()?.document.play.companions ?? {};
    putCompanionsInForce(registry, held === undefined ? NO_COMPANION_READS : companionReadsOf(held, play));
  });

  return query;
}
