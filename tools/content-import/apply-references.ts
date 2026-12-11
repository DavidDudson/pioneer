/**
 * The pure part of `--apply-references <field>[,<field>...]` (ADR-0031): a committed entry whose backlog lists an
 * `unresolved-reference` gap on a data field of those named takes the reference the import now resolves for it, and the
 * gap leaves the backlog. A field the entry already holds stays as committed, and so does everything else. With
 * `archetype`, the archetypes the import now builds join the pack too (their feats' references point at them).
 */
import { BacklogGapType, BacklogItemType, KindDataGapReason } from '@pioneer/interop/foundry';
import type { BacklogItem } from '@pioneer/interop/foundry';

type JsonRecord = Readonly<Record<string, unknown>>;

/** The fields `--apply-references` can fill: the references of a feat to its archetype and of a heritage to its ancestry. */
export const REFERENCE_FIELDS: ReadonlySet<string> = new Set(['archetype', 'ancestry']);

/** The fields to fill, by the slug of the entry whose backlog lists them. */
export type WantedReferences = ReadonlyMap<string, ReadonlySet<string>>;

function isRecord(node: unknown): node is JsonRecord {
  return typeof node === 'object' && node !== null && !Array.isArray(node);
}

/** The key of one filled gap. */
function gapKey(slug: string, field: string): string {
  return `${slug}|${field}`;
}

/** The fields of `fields` each entry of `pack` has an unresolved reference gap on. */
export function wantedReferences(
  backlog: ReadonlyArray<BacklogItem>,
  pack: string,
  fields: ReadonlySet<string>,
): WantedReferences {
  const wanted = backlog.flatMap((item) => {
    if (item.type !== BacklogItemType.Entry || item.pack !== pack || item.leftOut !== undefined) {
      return [];
    }

    const named = item.gaps.flatMap((gap) =>
      gap.type === BacklogGapType.Field && gap.reason === KindDataGapReason.UnresolvedReference && fields.has(gap.field)
        ? [gap.field]
        : [],
    );

    return named.length > 0 ? [[item.slug, new Set(named)] as const] : [];
  });

  return new Map(wanted);
}

/** A kind file after the merge, and the gaps (`slug|field`) it answered. */
export interface ReferenceMerge {
  readonly entries: ReadonlyArray<unknown>;
  readonly filled: ReadonlyArray<string>;
}

/**
 * `entries` with each wanted field the entry lacks set to the import's `data` of the same slug, when the import has it.
 * `fresh` is the import's `data` by slug.
 */
export function withFilledReferences(
  entries: ReadonlyArray<unknown>,
  fresh: ReadonlyMap<string, unknown>,
  wanted: WantedReferences,
): ReferenceMerge {
  const filled: Array<string> = [];

  const merged = entries.map((entry) => {
    const slug = isRecord(entry) ? String(entry['slug']) : '';
    const fields = wanted.get(slug);
    const held = isRecord(entry) ? entry['data'] : undefined;
    const incoming = fresh.get(slug);

    if (!isRecord(entry) || fields === undefined || !isRecord(held) || !isRecord(incoming)) {
      return entry;
    }

    const taken = [...fields].filter((field) => held[field] === undefined && incoming[field] !== undefined);

    for (const field of taken) {
      filled.push(gapKey(slug, field));
    }

    return taken.length === 0
      ? entry
      : { ...entry, data: { ...held, ...Object.fromEntries(taken.map((field) => [field, incoming[field]])) } };
  });

  return { entries: merged, filled };
}

/** `backlog` without the gaps answered; an entry left with no gap and not left out leaves it too. */
export function withoutFilledGaps(
  backlog: ReadonlyArray<BacklogItem>,
  pack: string,
  filled: ReadonlySet<string>,
): ReadonlyArray<BacklogItem> {
  return backlog.flatMap((item) => {
    if (item.type !== BacklogItemType.Entry || item.pack !== pack) {
      return [item];
    }

    const gaps = item.gaps.filter(
      (gap) => !(gap.type === BacklogGapType.Field && filled.has(gapKey(item.slug, gap.field))),
    );

    if (gaps.length === item.gaps.length) {
      return [item];
    }

    return gaps.length === 0 && item.leftOut === undefined ? [] : [{ ...item, gaps }];
  });
}

/** The archetype entries of `fresh` (of `pack`) the pack lacks by slug. */
export function newArchetypes<Entry extends { readonly pack: string; readonly kind: string; readonly slug: string }>(
  fresh: ReadonlyArray<Entry>,
  pack: string,
  committed: ReadonlyArray<{ readonly slug: string }>,
): ReadonlyArray<Entry> {
  const have = new Set(committed.map(({ slug }) => slug));

  return fresh.filter((entry) => entry.pack === pack && entry.kind === 'archetype' && !have.has(entry.slug));
}
