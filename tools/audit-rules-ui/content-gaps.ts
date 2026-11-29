import { PredicateStrings, StatisticData } from './schemas.ts';
import type { Entry, Rule } from './schemas.ts';
import { Bucket } from './tally.ts';
import type { Tally } from './tally.ts';

const KEY_PATH = /^[a-z\d](?:[a-z\d]|[-:](?=[a-z\d]))*$/u;

/** A quoted key path in source: a selector, domain or roll option an engine module names itself. */
const QUOTED_KEY = /[\u{22}\u{27}\u{60}](?<literal>[a-z][a-z\d:-]{1,60})[\u{22}\u{27}\u{60}]/gu;

/** Engine-side directories, and the schemas they read. */
const ENGINE_PATHS = [
  'libs/rules/engine/',
  'libs/rules/grants/',
  'libs/rules/predicate/',
  'libs/rules/sdk/',
  'libs/character/domain/',
  'libs/character/application/',
];

/** Elements whose selectors name a statistic or a domain, so an unknown one is silently inert. */
const STATISTIC_KEYS = new Set(['FlatModifier', 'Change', 'DexterityCap', 'AdjustModifier']);
const NUMBER_TAIL = /:\d+$/u;

export interface RuleAt {
  readonly who: string;
  readonly rule: Rule;
}

export function rulesAt(entries: ReadonlyArray<Entry>): Array<RuleAt> {
  return entries.flatMap((entry) => entry.rules.map((rule) => ({ who: `${entry.pack}/${entry.slug}`, rule })));
}

function asList(value: ReadonlyArray<string> | string | undefined): Array<string> {
  return value === undefined ? [] : [value].flat();
}

/** Key paths that engine-side sources spell out, so the engine knows them. */
export function engineLiterals(sources: ReadonlyMap<string, string>): Set<string> {
  const engine = [...sources].filter(([file]) => ENGINE_PATHS.some((path) => file.startsWith(path)));

  return new Set(engine.flatMap(([, text]) => [...text.matchAll(QUOTED_KEY)].map((match) => match[1] ?? '')));
}

function knownSelectors(entries: ReadonlyArray<Entry>, literals: ReadonlySet<string>): Set<string> {
  const known = new Set(literals);

  for (const entry of entries.filter(({ kind }) => kind === 'statistic')) {
    const data = StatisticData.safeParse(entry.data);

    if (data.success) {
      known.add(data.data.selector);

      for (const domain of data.data.domains) {
        known.add(domain);
      }
    }
  }

  return known;
}

/** Selectors of modifier rules that no statistic, domain or engine module defines. */
export function tallyInertSelectors(tally: Tally, entries: ReadonlyArray<Entry>, literals: ReadonlySet<string>): void {
  const known = knownSelectors(entries, literals);

  for (const { who, rule } of rulesAt(entries).filter(({ rule: each }) => STATISTIC_KEYS.has(each.key))) {
    for (const selector of [...asList(rule.selector), ...asList(rule.selectors)]) {
      if (KEY_PATH.test(selector) && !known.has(selector)) {
        tally.add(Bucket.Selector, `${rule.key} ${selector}`, who);
      }
    }
  }
}

/** The string values of a predicate: its roll options and the operands of its comparisons. */
export function predicateStrings(rule: Rule): Array<string> {
  return PredicateStrings.parse(rule.predicate ?? []);
}

/** The longest listed namespace the option starts with. */
function namespaceOf(option: string, namespaces: ReadonlyMap<string, string>): string | undefined {
  const parts = option.split(':');
  const prefixes = parts.map((_part, index) => parts.slice(0, parts.length - index).join(':'));

  return prefixes.find((prefix) => namespaces.has(prefix));
}

/** Options a rule sets: a RollOption's, and the one a ChoiceSet writes. */
function emittedOptions(entries: ReadonlyArray<Entry>): Set<string> {
  const emitted = new Set<string>();

  for (const { rule } of rulesAt(entries)) {
    for (const option of asList(rule.option)) {
      emitted.add(option);
      emitted.add(`${rule.domain ?? ''}:${option}`);
    }

    if (rule.rollOption !== undefined) {
      emitted.add(rule.rollOption);
    }
  }

  return emitted;
}

export interface Known {
  readonly namespaces: ReadonlyMap<string, string>;
  readonly literals: ReadonlySet<string>;
}

interface OptionFacts {
  readonly namespaces: ReadonlyMap<string, string>;
  readonly emitted: ReadonlySet<string>;
  readonly literals: ReadonlySet<string>;
}

function isUnset(option: string, namespace: string | undefined, facts: OptionFacts): boolean {
  const base = option.replace(NUMBER_TAIL, '');
  const kind = namespace === undefined ? undefined : facts.namespaces.get(namespace);
  const named = facts.emitted.has(option) || facts.emitted.has(base) || facts.literals.has(base);
  const engineNamespace = namespace !== undefined && facts.literals.has(namespace);

  return !option.includes('{') && kind !== 'known' && !named && !engineNamespace;
}

function optionLabel(option: string, namespace: string | undefined): string {
  return namespace === undefined ? `(unlisted namespace) ${option.split(':')[0] ?? ''}` : `(situational) ${namespace}`;
}

/** Roll options a predicate reads that no pack rule or engine module sets: they stay conditional until claimed. */
export function tallyUnsetOptions(tally: Tally, entries: ReadonlyArray<Entry>, known: Known): void {
  const facts: OptionFacts = {
    namespaces: known.namespaces,
    emitted: emittedOptions(entries),
    literals: known.literals,
  };

  for (const { who, rule } of rulesAt(entries).filter(({ rule: each }) => each.predicate !== undefined)) {
    for (const option of predicateStrings(rule)) {
      const namespace = namespaceOf(option, known.namespaces);

      if (isUnset(option, namespace, facts)) {
        tally.add(Bucket.Option, optionLabel(option, namespace), who);
      }
    }
  }
}
