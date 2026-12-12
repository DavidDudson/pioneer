/**
 * Tells why an AoN listing row has no entry of the same name in the packs (Epic 9.7): most are naming, not gaps. A row
 * is a variant the pack models as one entry, an item activation AoN lists on its own, a kind the packs lack, a likely
 * AoN typo, or left for review (a real gap until a person says otherwise). Nothing here guesses a gap away: a row no
 * rule explains stays in `review`.
 */
import { foldName } from '@pioneer/shared/utils';

/** Why a row has no pack entry of its name. */
export type RemasterClass =
  'activation' | 'variant' | 'missing-kind' | 'modelled' | 'out-of-scope' | 'non-entry' | 'typo' | 'review';

/** An AoN listing row: the page type it sits under and its name. */
export interface RemasterCandidate {
  readonly type: string;
  readonly name: string;
}

/** Rows of a book's page furniture, not content: a sidebar, a category index, the book's own source row. */
const NON_ENTRY_TYPES: ReadonlySet<string> = new Set(['Category Page', 'Sidebar', 'Source']);

/**
 * AoN page types that need a `ContentKind` nobody has built yet, so none of their rows can be an entry. Vehicles, siege
 * weapons, diseases (curses and item curses are diseases with another trait), followers, planes and creature
 * adjustments are decided in #2571; the rest wait on #1244.
 */
const MISSING_KIND_TYPES: ReadonlySet<string> = new Set([
  'Creature Adjustment',
  'Curse',
  'Curses',
  'Diseases',
  'Familiar Abilities',
  'Follower',
  'Hazard',
  'Hazards',
  'Item Curses',
  'Planes',
  'Relic Gifts',
  'Set Relics',
  'Siege Weapons',
  'Vehicles',
]);

/**
 * AoN page types the packs already model, with where each lives (docs/architecture/content-model.md, "Page types that
 * are not kinds"). A row of one is explained, not a gap in a kind.
 */
const MODELLED_TYPES: ReadonlyMap<string, string> = new Map([
  ['Animal Companion', 'class-feature'],
  ['Apparitions', 'class-feature'],
  ['Arcane Schools', 'class-feature'],
  ['Arcane Thesis', 'class-feature'],
  ['Armor Specialization', 'effect'],
  ['Bloodlines', 'class-feature'],
  ['Champion Causes', 'class-feature'],
  ['Class Kits', 'kit'],
  ['Companions', 'class-feature'],
  ['Creature Family', 'creature'],
  ['Doctrines', 'class-feature'],
  ['Domains', 'spell'],
  ['Druidic Orders', 'class-feature'],
  ['Eidolons', 'class-feature'],
  ['Epithets', 'class-feature'],
  ["Hunter's Edges", 'class-feature'],
  ['Hybrid Studies', 'class-feature'],
  ['Ikons', 'class-feature'],
  ['Implements', 'class-feature'],
  ['Innovations', 'class-feature'],
  ['Instincts', 'class-feature'],
  ['Kineticist Element', 'class-feature'],
  ['Languages', 'language'],
  ['Lessons', 'class-feature'],
  ['Methodologies', 'class-feature'],
  ['Monsters', 'creature'],
  ['Muses', 'class-feature'],
  ['Mysteries', 'class-feature'],
  ['Patron Themes', 'class-feature'],
  ['Rackets', 'class-feature'],
  ['Research Fields', 'class-feature'],
  ['Rules', 'variant-rule'],
  ['Runesmith Rune', 'class-feature'],
  ['Swashbuckler Styles', 'class-feature'],
  ['Traits', 'trait'],
  ['Ways', 'class-feature'],
  ['Weapon Critical Specialization', 'effect'],
]);

/** Guidance about building a character, not content a character can hold. */
const OUT_OF_SCOPE_TYPES: ReadonlySet<string> = new Set(['Class Sample Builds']);

/**
 * An item activation AoN lists as an action has no name of its own: the row's name is its trait list and time, however
 * it is written ("(concentrate, manipulate)", "manipulate", "1 minute (concentrate)", "concenctrate"). A real action
 * name starts with a capital, so a name with none is a trait list.
 */
const ACTIVATION_NAME = /^[\d\s(),a-z-]+$/u;

/** A precious material, alone or as armor, a shield, a weapon or an object, with its grade: "Silver Armor (Low-Grade)". */
/** A precious material at the start of a name; what follows must be an item word or a grade. */
const PRECIOUS_MATERIAL =
  /^(?:abysium|adamantine|cold iron|dawnsilver|djezet|duskwood|inubrix|noqual|orichalcum|peachwood|siccatite|silver|sovereign steel|warpglass)\b/iu;

const MATERIAL_REST = /^(?:armor|buckler|object|shield|tower shield|weapon)?\s*(?:\((?:low|standard|high)-grade\))?$/iu;

/** A tier or rune suffix: "(Greater)", "(+2 Greater Striking)". */
const TIER_SUFFIX = /\s*\((?:lesser|moderate|greater|major|true|\+\d[^)]*)\)$/iu;
const TIER_PREFIX = /^(?:lesser|moderate|greater|major|true)\s+/iu;
const GENERIC_MAGIC = /^magic (?:armor|weapon|scroll)\b/iu;
const RANKED_SCROLL = /^\d+(?:st|nd|rd|th)-rank\s+scroll$/iu;

/** Names shorter than this are too close to anything for a typo to mean much. */
const MIN_TYPO_LENGTH = 8;
const MAX_TYPO_DISTANCE = 2;

function editDistance(left: string, right: string): number {
  const leftChars = left.split('');
  const rightChars = right.split('');
  let previous = rightChars.map((_char, index) => index + 1);
  previous.unshift(0);

  for (const [row, leftChar] of leftChars.entries()) {
    const current = [row + 1];

    for (const [column, rightChar] of rightChars.entries()) {
      const substitution = (previous[column] ?? 0) + (leftChar === rightChar ? 0 : 1);
      current.push(Math.min(substitution, (previous[column + 1] ?? 0) + 1, (current[column] ?? 0) + 1));
    }

    previous = current;
  }

  return previous.at(-1) ?? 0;
}

/** A pack name one or two edits from the row's name, in a name long enough to mean it. */
function nearTypo(name: string, packNames: ReadonlySet<string>): boolean {
  const normal = foldName(name);

  return (
    normal.length >= MIN_TYPO_LENGTH &&
    [...packNames].some(
      (other) =>
        Math.abs(other.length - normal.length) <= MAX_TYPO_DISTANCE && editDistance(normal, other) <= MAX_TYPO_DISTANCE,
    )
  );
}

function isVariant(name: string, packNames: ReadonlySet<string>): boolean {
  if (
    (PRECIOUS_MATERIAL.test(name) && MATERIAL_REST.test(name.replace(PRECIOUS_MATERIAL, '').trim())) ||
    GENERIC_MAGIC.test(name) ||
    RANKED_SCROLL.test(name)
  ) {
    return true;
  }

  const base = foldName(name.replace(TIER_SUFFIX, '').replace(TIER_PREFIX, ''));

  return base !== foldName(name) && packNames.has(base);
}

/** The class an AoN page type gives all its rows, or nothing when its rows are judged by name. */
function classifyPageType(type: string): RemasterClass | undefined {
  if (NON_ENTRY_TYPES.has(type)) {
    return 'non-entry';
  }

  if (MODELLED_TYPES.has(type)) {
    return 'modelled';
  }

  if (OUT_OF_SCOPE_TYPES.has(type)) {
    return 'out-of-scope';
  }

  return MISSING_KIND_TYPES.has(type) ? 'missing-kind' : undefined;
}

/**
 * Classifies one row that has no pack entry of its name. `packNames` holds the normalised names of the packs' entries
 * (`normaliseName`). A row is a non-entry when it is page furniture, an activation when it is an action row named only by its traits, a modelled row when its AoN
 * page type lives under another kind, out of scope when it is build guidance, a missing kind when its
 * AoN page type has no `ContentKind` yet, a variant when it is a precious-material grade, a tiered or runed form of a pack
 * entry, or a generic magic item, and a typo when a pack name is one or two edits away.
 */
export function classifyRemasterCandidate(
  { type, name }: RemasterCandidate,
  packNames: ReadonlySet<string>,
): RemasterClass {
  if (type === 'Action' && ACTIVATION_NAME.test(name.trim())) {
    return 'activation';
  }

  const typeClass = classifyPageType(type);

  if (typeClass) {
    return typeClass;
  }

  if (isVariant(name, packNames)) {
    return 'variant';
  }

  return nearTypo(name, packNames) ? 'typo' : 'review';
}
