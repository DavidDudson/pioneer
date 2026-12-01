import { isFields } from './translate-choice-reads';
import type { Fields } from './translate-choice-reads';

/**
 * A selector Foundry builds from the id of the item that holds the element (`{item|id}-damage`, `{item|_id}-attack`),
 * which for a weapon is the weapon's own attack or damage roll. Pioneer's engine names those rolls by the weapon's slug
 * (`<slug>-attack`, `<slug>-damage`), and a weapon's slug is its entry's, so the id becomes the slug. Only the
 * attack and damage rolls are read this way: any other selector built from the item's id (`-inline-damage`, an
 * ammunition's `-ranged-damage`) names a roll Pioneer's engine does not make, and is left as it is, so the element
 * fails and is kept for the backlog.
 */

const ITEM_IDS: ReadonlyArray<string> = ['{item|id}', '{item|_id}'];
const OWN_ROLLS: ReadonlySet<string> = new Set(['-attack', '-damage']);

/** A selector built from the item's id and ending in an own roll, with the id as `slug`; any other selector as it is. */
function ownSelector(selector: unknown, slug: string): unknown {
  if (typeof selector !== 'string') {
    return selector;
  }

  const id = ITEM_IDS.find((each) => selector.startsWith(each));
  const roll = id === undefined ? '' : selector.slice(id.length);

  return OWN_ROLLS.has(roll) ? `${slug}${roll}` : selector;
}

/**
 * `raw` with the selectors built from the item's own id as the weapon's slug, when `slug` is the slug of a weapon
 * entry; any element, or an entry that is no weapon, as it is.
 */
export function withOwnRolls<Raw>(raw: Raw, slug: string | undefined): Raw | Fields {
  if (slug === undefined || !isFields(raw)) {
    return raw;
  }

  const { selector, selectors } = raw;

  if (selector !== undefined) {
    return {
      ...raw,
      selector: Array.isArray(selector)
        ? selector.map((each: unknown) => ownSelector(each, slug))
        : ownSelector(selector, slug),
    };
  }

  return Array.isArray(selectors)
    ? { ...raw, selectors: selectors.map((each: unknown) => ownSelector(each, slug)) }
    : raw;
}
