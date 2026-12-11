import type { PropertyContext } from '@pioneer/frontier/data';
import { describe, expect, it } from 'vitest';

import { RULES_PROPERTY_KINDS, RulesPropertyKindId } from './rules-property-kinds';

/** German, so a plain comma join cannot pass for the locale's own list. */
const LIST = new Intl.ListFormat('de', { style: 'long', type: 'conjunction' });

const CONTEXT: PropertyContext = {
  compareText: (left, right) => left.localeCompare(right),
  formatNumber: String,
  formatList: (items) => LIST.format(items),
  formatDate: (value) => value.toString(),
  translate: (key) => `<${key}>`,
};

describe('the ranked label kind', () => {
  const found = RULES_PROPERTY_KINDS.find(({ id }) => id === RulesPropertyKindId.RankedLabel);

  if (found === undefined) {
    throw new Error('The ranked label kind is not registered.');
  }

  it('orders by where the label sits in its set, not by its words', () => {
    const rare = { key: 'rarity.rare', order: 2 };
    const common = { key: 'rarity.common', order: 0 };

    expect(found.compare(common, rare, CONTEXT)).toBeLessThan(0);
    expect(found.compare(rare, common, CONTEXT)).toBeGreaterThan(0);
    expect(found.compare(rare, { ...rare }, CONTEXT)).toBe(0);
  });

  it('reads by the words of the label in the language of the viewer', () => {
    expect(found.text({ key: 'rarity.rare', order: 2 }, CONTEXT)).toBe('<rarity.rare>');
  });
});
