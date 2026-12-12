import { describe, expect, test } from 'bun:test';

import { foldName } from '@pioneer/shared/utils';

import { classifyRemasterCandidate } from './remaster-audit';

const PACK_NAMES: ReadonlySet<string> = new Set(
  ['Eagle-Eye Elixir', 'Alacritous Horseshoes', 'Eagle Eye Lens', 'Birchstaff'].map((name) => foldName(name)),
);

function classify(type: string, name: string): string {
  return classifyRemasterCandidate({ type, name }, PACK_NAMES);
}

describe('classifyRemasterCandidate', () => {
  test('an action row named only by its traits is an activation', () => {
    expect(classify('Action', '(concentrate)')).toBe('activation');
    expect(classify('Action', '(concenctrate, manipulate)')).toBe('activation');
    expect(classify('Action', '(aura, concentrate, fire)')).toBe('activation');
    expect(classify('Action', 'manipulate')).toBe('activation');
    expect(classify('Action', '1 minute (concentrate, manipulate)')).toBe('activation');
  });

  test('a named action row is not an activation', () => {
    expect(classify('Action', 'Eagle Eye Lens (concentrate)')).toBe('review');
  });

  test.each([
    ['Vehicles', 'Chariot'],
    ['Siege Weapons', 'Catapult'],
    ['Diseases', 'Filth Fever'],
    ['Item Curses', 'Cursed Dagger'],
    ['Follower', 'Squire'],
    ['Planes', 'Elysium'],
    ['Creature Adjustment', 'Elite'],
  ])('%s has no kind yet, so a row is a missing kind', (type, name) => {
    expect(classify(type, name)).toBe('missing-kind');
  });

  test.each([
    ['Traits', 'Aquadynamic'],
    ['Languages', 'Draconic'],
    ['Rules', 'Flat Checks'],
    ['Bloodlines', 'Draconic'],
    ['Creature Family', 'Dragon'],
    ['Monsters', 'Goblin Warrior'],
  ])('%s lives under another kind, so a row is modelled', (type, name) => {
    expect(classify(type, name)).toBe('modelled');
  });

  test('build guidance is out of scope', () => {
    expect(classify('Class Sample Builds', 'Fighter Sample')).toBe('out-of-scope');
  });

  test('page furniture is a non-entry', () => {
    expect(classify('Sidebar', 'Flat Checks')).toBe('non-entry');
    expect(classify('Source', 'Player Core')).toBe('non-entry');
  });

  test('material grades, tiers, runes and generic magic items are variants', () => {
    expect(classify('Equipment', 'Silver Armor (Low-Grade)')).toBe('variant');
    expect(classify('Equipment', 'Cold Iron')).toBe('variant');
    expect(classify('Equipment', 'Eagle-Eye Elixir (Greater)')).toBe('variant');
    expect(classify('Equipment', 'Major Birchstaff')).toBe('variant');
    expect(classify('Equipment', 'Magic Weapon (+2 Greater Striking)')).toBe('variant');
    expect(classify('Equipment', '3rd-rank Scroll')).toBe('variant');
  });

  test('a tier of an item the packs lack is not a variant', () => {
    expect(classify('Equipment', 'Greater Mystery Orb')).toBe('review');
  });

  test('a name one edit from a pack name is a typo', () => {
    expect(classify('Equipment', 'Alacritous Horsehoes')).toBe('typo');
  });

  test('anything else is left for review', () => {
    expect(classify('Feats', 'Totally New Feat')).toBe('review');
  });
});
