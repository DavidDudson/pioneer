import { rulesAt } from './content-gaps.ts';
import type { Entry } from './schemas.ts';

const EXAMPLES = 3;

/** A module that mentions this many keys dispatches over all of them rather than evaluating one. */
const HUB_KEYS = 12;

const ENGINE_PATHS = [
  'libs/rules/engine/src/',
  'libs/rules/grants/src/',
  'libs/rules/predicate/src/',
  'libs/character/domain/src/',
  'libs/character/application/src/',
];

const PRESENTATION = /^(?:libs\/[^/]+\/(?:ui|feature)\/|libs\/play\/|libs\/frontier\/|apps\/web\/)/u;
const NOT_PRESENTED = /^(?:libs\/rules\/engine\/|libs\/rules\/sdk\/|libs\/interop\/|apps\/api\/)/u;
const KEY_REFERENCE = /RuleElementKey\.(?<key>\w+)/gu;
const MENTIONS = [KEY_REFERENCE, /'(?<key>[A-Z]\w+)'/gu, /\b(?<key>[A-Z]\w+?)Element\b/gu];
const KEY_ENTRY = /^\s+(?<key>\w+): '\k<key>',$/gmu;
const WORD = /\b[A-Za-z_]\w{3,}\b/gu;
const FIELD = /^ {2}readonly (?<field>\w+)\??:/gmu;
const EXPORTED_TYPE = /^export (?:interface|type) (?<name>\w+)/u;
const MIN_FIELD_LENGTH = 4;
const SUMMARISED_START = 'export const SUMMARISED';

/** Elements that build or grant rather than change a statistic, so a preview has no effect line to word for them. */
const STRUCTURAL = new Set([
  'GrantItem',
  'ChoiceSet',
  'RollOption',
  'ItemAlteration',
  'Proficiency',
  'MartialProficiency',
  'ProficiencyBonus',
  'SpellcastingEntry',
  'SpellSlots',
  'PoolSpells',
  'DeitySpells',
  'SignatureSpells',
  'FocusSpells',
  'InnateSpells',
  'RepertoireSpells',
  'RepertoireCount',
  'RepertoireDeitySpells',
  'Language',
  'LiftRestriction',
]);

export interface KeyRow {
  readonly key: string;
  readonly entries: number;
  readonly rules: number;
  /** An engine-side module other than a dispatcher mentions the key. */
  readonly evaluated: boolean;
  /** The effect summary has no line for it, so a preview says "not summarised". */
  readonly notSummarised: boolean;
  readonly examples: ReadonlyArray<string>;
}

export interface UnreadField {
  readonly module: string;
  readonly type: string;
  readonly field: string;
  readonly presentation: boolean;
}

interface Usage {
  readonly who: Set<string>;
  rules: number;
}

/** Every rule element key, from the registry in rule-key.ts. */
export function ruleKeys(registry: string): Array<string> {
  return [...registry.matchAll(KEY_ENTRY)].map((match) => match[1] ?? '');
}

function mentionedKeys(text: string, keys: ReadonlySet<string>): Set<string> {
  const found = MENTIONS.flatMap((mention) => [...text.matchAll(mention)].map((match) => match[1] ?? ''));

  return new Set(found.filter((key) => keys.has(key)));
}

/** The keys the effect summary has lines for (SUMMARISED in effect-lines.ts). */
export function summarisedKeys(effectLines: string): Set<string> {
  const start = effectLines.indexOf(SUMMARISED_START);
  const block = effectLines.slice(start, effectLines.indexOf(']);', start));

  return new Set([...block.matchAll(KEY_REFERENCE)].map((match) => match[1] ?? ''));
}

function usageOf(entries: ReadonlyArray<Entry>): Map<string, Usage> {
  const usage = new Map<string, Usage>();

  for (const { who, rule } of rulesAt(entries)) {
    const used = usage.get(rule.key) ?? { who: new Set<string>(), rules: 0 };

    used.who.add(who);
    used.rules += 1;
    usage.set(rule.key, used);
  }

  return usage;
}

/** Each rule element key with the committed content that uses it, and whether the engine evaluates it. */
export function keyRows(
  entries: ReadonlyArray<Entry>,
  keys: ReadonlyArray<string>,
  sources: ReadonlyMap<string, string>,
): Array<KeyRow> {
  const known = new Set(keys);
  const engine = [...sources].filter(([file]) => ENGINE_PATHS.some((path) => file.startsWith(path)));
  const mentions = engine.map(([, text]) => mentionedKeys(text, known));
  const usage = usageOf(entries);
  const summarised = summarisedKeys(sources.get('libs/rules/engine/src/effect-lines.ts') ?? '');

  return keys
    .map((key): KeyRow => {
      const used = usage.get(key);

      return {
        key,
        entries: used?.who.size ?? 0,
        rules: used?.rules ?? 0,
        evaluated: mentions.some((found) => found.has(key) && found.size < HUB_KEYS),
        notSummarised: !summarised.has(key) && !STRUCTURAL.has(key),
        examples: [...(used?.who ?? [])].slice(0, EXAMPLES),
      };
    })
    .toSorted((left, right) => right.entries - left.entries);
}

function wordsOf(text: string): Array<string> {
  return text.match(WORD) ?? [];
}

interface TypeField {
  readonly type: string;
  readonly field: string;
}

function fieldsOf(text: string): Array<TypeField> {
  return text.split(/\n(?=export )/u).flatMap((chunk) => {
    const type = EXPORTED_TYPE.exec(chunk)?.[1] ?? '';

    return type === '' ? [] : [...chunk.matchAll(FIELD)].map((match) => ({ type, field: match[1] ?? '' }));
  });
}

/** Engine output fields (readonly members) whose name no file outside the engine, schemas and importers reads. */
export function unreadFields(sources: ReadonlyMap<string, string>): Array<UnreadField> {
  const outside = [...sources].filter(([file]) => !NOT_PRESENTED.test(file));
  const read = new Set(outside.flatMap(([, text]) => wordsOf(text)));
  const shown = new Set(outside.filter(([file]) => PRESENTATION.test(file)).flatMap(([, text]) => wordsOf(text)));

  const modules = [...sources].filter(
    ([file]) => file.startsWith('libs/rules/engine/src/') && !file.endsWith('index.ts'),
  );

  return modules.flatMap(([file, text]) =>
    fieldsOf(text)
      .filter(({ field }) => field.length >= MIN_FIELD_LENGTH && !read.has(field))
      .map(({ type, field }) => ({
        module: file.split('/').pop() ?? file,
        type,
        field,
        presentation: shown.has(field),
      })),
  );
}
