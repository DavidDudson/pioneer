import * as z from 'zod';

const Names = z.union([z.string(), z.array(z.string())]);

/** The fields of a rule the audit reads; every other field passes through. */
export const Rule = z.looseObject({
  key: z.string(),
  selector: Names.optional(),
  selectors: Names.optional(),
  option: Names.optional(),
  rollOption: z.string().optional(),
  domain: z.string().optional(),
  predicate: z.unknown().optional(),
});

export type Rule = z.output<typeof Rule>;

export const Entry = z.looseObject({
  pack: z.string(),
  slug: z.string(),
  kind: z.string(),
  rules: z.array(Rule).default([]),
  data: z.unknown().optional(),
});

export type Entry = z.output<typeof Entry>;

export const PackFile = z.array(Entry);

export const StatisticData = z.looseObject({
  selector: z.string(),
  domains: z.array(z.string()).default([]),
});

export const CorePack = z.looseObject({ rollOptionNamespaces: z.record(z.string(), z.string()) });

const Gap = z.looseObject({
  type: z.string(),
  key: z.string().optional(),
  field: z.string().optional(),
  reason: z.string().optional(),
  trait: z.string().optional(),
  enricher: z.string().optional(),
  markup: z.string().optional(),
  entry: z.string().optional(),
});

export type Gap = z.output<typeof Gap>;

const BacklogItem = z.looseObject({
  type: z.string(),
  pack: z.string().optional(),
  slug: z.string().optional(),
  kind: z.string().optional(),
  reason: z.string().optional(),
  leftOut: z.looseObject({ reason: z.string() }).optional(),
  gaps: z.array(Gap).default([]),
});

export type BacklogItem = z.output<typeof BacklogItem>;

export const BacklogFile = z.looseObject({ backlog: z.array(BacklogItem) });

type Strings = Array<string>;

/** Operators whose operands are statistic paths or numbers, not roll options. */
const COMPARISONS = new Set(['eq', 'gt', 'gte', 'lt', 'lte']);

/** Every string in a predicate tree: its roll options and the operands of its comparisons. */
export const PredicateStrings: z.ZodType<Strings> = z.lazy(() =>
  z.union([
    z.string().transform((text): Strings => [text]),
    z.array(PredicateStrings).transform((items): Strings => items.flat()),
    z.record(z.string(), PredicateStrings).transform((fields): Strings =>
      Object.entries(fields)
        .filter(([operator]) => !COMPARISONS.has(operator))
        .flatMap(([, strings]) => strings),
    ),
    z.union([z.number(), z.boolean(), z.null()]).transform((): Strings => []),
  ]),
);

export interface RuleOwned {
  readonly entryId: string;
  readonly rule: Rule;
}

export function flattenRules(entries: ReadonlyArray<Entry>): Array<RuleOwned> {
  return entries.flatMap((entry) => entry.rules.map((rule) => ({ entryId: `${entry.pack}/${entry.slug}`, rule })));
}
