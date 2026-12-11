import type { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';

import { openTool, pageText, present, typeInto, typeJson } from './playground-harness';

function queryInput(harness: RouterTestingHarness): HTMLInputElement {
  const fields = [...present(harness.routeNativeElement).querySelectorAll<HTMLElement>('fr-field')];

  const field = present(
    fields.find((candidate) => candidate.querySelector('fr-label')?.textContent.trim() === 'Filters as a link'),
  );

  return present(field.querySelector<HTMLInputElement>('fr-text-input input'));
}

/** The page after the tool opens and `query` is typed into the filters link, when given. */
async function filteredBy(query?: string): Promise<RouterTestingHarness> {
  const harness = await openTool('Content filters');

  if (query !== undefined) {
    await typeInto(harness, queryInput(harness), query);
  }

  return harness;
}

describe('RulesPlaygroundPage content filters', () => {
  it('opens on the example entries filtered by the example query', async () => {
    const harness = await filteredBy();

    expect(pageText(harness)).toContain('11 entries of 32 kept.');
    expect(pageText(harness)).toContain('As a link: ?f=level:..5~rarity:common,uncommon~traits:!fire');
    expect(pageText(harness)).toContain('Longsword (Weapon)');
    expect(pageText(harness)).not.toContain('Fireball (Spell)');
  });

  it('shows each kept entry’s source line (ADR-0005)', async () => {
    const harness = await filteredBy();

    const lines = present(harness.routeNativeElement).querySelectorAll('pio-source-line');
    expect(lines).toHaveLength(11);
    expect(lines[0]?.textContent).toMatch(/^Player Core p\. \d+$/u);
  });

  it.each([
    {
      name: 'filters again as the query changes',
      query: 'traits:fire',
      kept: 'Fireball (Spell)',
      dropped: ['Longsword (Weapon)'],
    },
    {
      name: 'filters feats and actions by action cost',
      query: 'action-cost:two',
      kept: 'Sudden Charge (Feat)',
      dropped: ['Aid (Action)', 'Fireball (Spell)'],
    },
    {
      name: 'filters equipment by weapon group',
      query: 'weapon-group:sword',
      kept: 'Longsword (Weapon)',
      dropped: ['Leather Armor (Armor)'],
    },
    {
      name: 'filters equipment by bulk and magic',
      query: 'bulk:..0.1~magical:no',
      kept: 'Backpack (Equipment)',
      dropped: ['Longsword (Weapon)'],
    },
  ])('$name', async ({ query, kept, dropped }) => {
    const harness = await filteredBy(query);

    expect(pageText(harness)).toContain(kept);
    expect(dropped.filter((text) => pageText(harness).includes(text))).toStrictEqual([]);
  });

  it.each([
    { name: 'labels facets and closed-set values', query: undefined, shown: ['Rarity', 'Uncommon'] },
    { name: 'labels feat and action facets', query: '', shown: ['Feat type', 'Mode', 'Encounter'] },
    {
      name: 'labels equipment facets and shows bulk in Bulk',
      query: '',
      shown: ['Weapon group', 'Armor category', 'Item type', '0.1'],
    },
    {
      name: 'says when nothing narrows the list',
      query: '',
      shown: ['No filters: every entry is kept.', '32 entries of 32 kept.'],
    },
  ])('$name', async ({ query, shown }) => {
    const harness = await filteredBy(query);

    expect(shown.filter((text) => !pageText(harness).includes(text))).toStrictEqual([]);
  });

  it('shows problems with the entries', async () => {
    const harness = await filteredBy();
    await typeJson(harness, 'not json');

    expect(pageText(harness)).toContain('This is not valid JSON');
  });
});
