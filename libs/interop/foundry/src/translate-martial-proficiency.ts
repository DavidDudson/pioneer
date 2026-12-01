import { Proficiency, RuleElementKey } from '@pioneer/rules/sdk';

import { slugify } from './foundry-slug';
import { isFields } from './translate-choice-reads';
import type { Fields } from './translate-choice-reads';

/**
 * Foundry's `MartialProficiency` in Pioneer's spelling (ADR-0008). Foundry names the proficiency by its `slug`, and
 * takes it from the label when the element has none; so does this. A `value` that is a rank number (1 trained to 4
 * legendary) is the rank by name. The `label` itself is already `display.label`. A definition that reads a pick or an
 * actor flag, a rank formula that reads the item, and `kind: defense` are left as they are.
 */

const RANKS: ReadonlyArray<Proficiency> = [
  Proficiency.Trained,
  Proficiency.Expert,
  Proficiency.Master,
  Proficiency.Legendary,
];

/** The label an element's `display` carries, when it has one. */
function labelOf(raw: Fields): string | undefined {
  const { display } = raw;

  return isFields(display) && typeof display['label'] === 'string' ? display['label'] : undefined;
}

/** The rank a number names (1 is trained); any other value as it is. */
function rankOf(value: unknown): unknown {
  return typeof value === 'number' && Number.isInteger(value) ? (RANKS[value - 1] ?? value) : value;
}

/** A `MartialProficiency` with its slug from its label and its rank by name; any other element as it is. */
export function withMartialProficiency<Raw>(raw: Raw): Raw | Fields {
  if (!isFields(raw) || raw['key'] !== RuleElementKey.MartialProficiency) {
    return raw;
  }

  const label = labelOf(raw);
  const slug = raw['slug'] ?? (label === undefined ? undefined : slugify(label));
  const named = slug === undefined ? raw : { ...raw, slug };

  return 'value' in named ? { ...named, value: rankOf(named['value']) } : named;
}
