/** How many entries a row names as examples. */
const EXAMPLES = 3;

export interface Row {
  readonly name: string;
  readonly entries: number;
  readonly examples: ReadonlyArray<string>;
}

type Names = Map<string, Set<string>>;

function byEntries(left: Row, right: Row): number {
  return right.entries - left.entries || left.name.localeCompare(right.name);
}

/** Entries counted once per name, grouped in named buckets. */
export class Tally {
  readonly #buckets = new Map<string, Names>();

  public add(bucket: string, name: string, entry: string): void {
    const names = this.#buckets.get(bucket) ?? new Map<string, Set<string>>();
    const entries = names.get(name) ?? new Set<string>();

    entries.add(entry);
    names.set(name, entries);
    this.#buckets.set(bucket, names);
  }

  /** The bucket's names, most entries first. */
  public rows(bucket: string): Array<Row> {
    const names: Names = this.#buckets.get(bucket) ?? new Map<string, Set<string>>();

    return [...names]
      .map(([name, entries]) => ({ name, entries: entries.size, examples: [...entries].slice(0, EXAMPLES) }))
      .toSorted(byEntries);
  }
}

export const Bucket = {
  Rule: 'rule',
  Field: 'field',
  Trait: 'trait',
  Text: 'text',
  Reference: 'reference',
  LeftOut: 'left-out',
  Vocabulary: 'vocabulary',
  Selector: 'selector',
  Option: 'option',
} as const;
