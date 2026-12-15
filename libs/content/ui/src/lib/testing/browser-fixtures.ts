import { signal } from '@angular/core';
import { FilterKind, FilterOperator } from '@pioneer/frontier';
import type { AsyncQuery, FilterField } from '@pioneer/frontier';
import { ContentPackBuilder } from '@pioneer/rules/rule-elements/testing';
import { ContentKind, ContentLicense, ContentText, RichText, slugName, SourceRef, Trait } from '@pioneer/rules/sdk';
import type { EntryPreview } from '@pioneer/rules/ui';

import type { BrowseReplacement, BrowseRow } from '../browse-row';
import type { ContentBrowserList } from '../browser-list';
import { EMPTY_BROWSER_STATE } from '../browser-state';
import type { ContentBrowserState, ContentEntryRef } from '../browser-state';

const PACK = new ContentPackBuilder()
  .withId('browser-ui-test')
  .withFeat('shield-block', { level: 1, traits: ['fighter', 'general'] })
  .withFeat('power-attack', { level: 1, traits: ['fighter', 'flourish'] })
  .withFeat('toughness', { level: 1, traits: ['general'] })
  .build();

const FEAT_LABEL = 'Feat';
const BOOK = SourceRef.parse({ kind: 'book', book: 'player-core', page: 1 });

/** The feats' rows as the table shows them. */
export const BROWSER_ROWS: ReadonlyArray<BrowseRow> = PACK.otherEntries.map((entry) => {
  const name = slugName(entry.slug);

  return {
    id: entry.id,
    entry: entry.id,
    name: entry.name,
    to: ['/content', ContentKind.Feat, name],
    ref: { kind: ContentKind.Feat, name },
    kind: FEAT_LABEL,
    level: '1',
    levelValue: 1,
    creature: undefined,
    feat: undefined,
    item: undefined,
    traits: entry.traits.map((trait) => ({ label: trait, tone: 'neutral' as const })),
    sources: [{ source: BOOK, book: undefined, license: ContentLicense.Orc }],
    legacy: false,
    replacedBy: [],
  };
});

/** The filter bar's one field. */
export const BROWSER_FIELDS: ReadonlyArray<FilterField> = [
  {
    id: 'trait',
    label: 'Trait',
    kind: FilterKind.Set,
    options: [
      { value: 'fighter', label: 'Fighter', count: 2 },
      { value: 'general', label: 'General', count: 2 },
    ],
  },
];

/**
 * The bar's field when a link excludes a value no entry left has: the server counted none for it, so it is offered
 * without a count, and its chip can be opened and cleared.
 */
export const HIDDEN_FIELDS: ReadonlyArray<FilterField> = [
  {
    id: 'trait',
    label: 'Trait',
    kind: FilterKind.Set,
    options: [
      { value: 'fighter', label: 'Fighter', count: 2 },
      { value: 'general', label: 'General', count: 2 },
      { value: 'evil', label: 'Evil' },
    ],
  },
];

/** Two chips of the one property: feats with Fighter, and not those with the hidden Evil. */
export const FILTERED_STATE: ContentBrowserState = {
  ...EMPTY_BROWSER_STATE,
  kinds: [ContentKind.Feat],
  filters: [
    { field: 'trait', operator: FilterOperator.Is, values: ['fighter'] },
    { field: 'trait', operator: FilterOperator.IsNot, values: ['evil'] },
  ],
};

/** The three feats, all of them. */
export const BROWSER_LIST: ContentBrowserList = {
  rows: BROWSER_ROWS,
  total: BROWSER_ROWS.length,
  searching: false,
  hasMore: false,
  loadingMore: false,
};

/** An entry's card. */
export const SHIELD_BLOCK_CARD: EntryPreview = {
  name: ContentText.parse('Shield Block'),
  level: undefined,
  traits: [Trait.parse('fighter'), Trait.parse('general')],
  summary: RichText.parse([
    { type: 'paragraph', content: [{ type: 'text', text: 'You snap your shield in place to ward off a blow.' }] },
  ]),
  sources: [BOOK],
};

/** The entry the three tiers share. */
export const SHIELD_BLOCK: ContentEntryRef = { kind: ContentKind.Feat, name: 'shield-block' };

/** A browser listing feats with an entry picked. */
export const PICKED_STATE: ContentBrowserState = {
  ...EMPTY_BROWSER_STATE,
  kinds: [ContentKind.Feat],
  selected: SHIELD_BLOCK,
};

/** A browser listing feats, nothing picked. */
export const LISTING_STATE: ContentBrowserState = { ...EMPTY_BROWSER_STATE, kinds: [ContentKind.Feat] };

/** A query that has loaded `data`. */
export function loaded<TData>(data: TData): AsyncQuery<TData> {
  return { data: signal(data), error: signal(undefined), isPending: () => false, isError: () => false };
}

/** `row` with its legacy flag set, and the entries that replace it. */
function legacyRow(row: BrowseRow, legacy: boolean, replacedBy: ReadonlyArray<BrowseReplacement> = []): BrowseRow {
  return { ...row, legacy, replacedBy };
}

/** The feats again, the first of them from a pre-remaster book. */
export const LEGACY_LIST: ContentBrowserList = {
  ...BROWSER_LIST,
  rows: BROWSER_ROWS.map((row, index) => legacyRow(row, index === 0)),
};

/** The second feat as the first one's replacement. */
const REPLACEMENT: BrowseReplacement = { name: BROWSER_ROWS[1]?.name ?? '', to: BROWSER_ROWS[1]?.to ?? [] };
export const REPLACEMENT_NAME = REPLACEMENT.name;

/** The feats again, the first of them legacy and replaced by the second. */
export const REPLACED_LIST: ContentBrowserList = {
  ...BROWSER_LIST,
  rows: BROWSER_ROWS.map((row, index) => legacyRow(row, index === 0, index === 0 ? [REPLACEMENT] : [])),
};
