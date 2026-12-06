import { Rarity } from '@pioneer/rules/sdk';

/** Message keys the feat picker renders with, spelled out so the key check sees them. */
export const FeatPickerMessage = {
  Category: 'rules.featPicker.column.category',
  Actions: 'rules.featPicker.column.actions',
  Prerequisites: 'rules.featPicker.column.prerequisites',
  Notes: 'rules.featPicker.column.notes',
} as const;

/** What each rarity above common is called, shown as a chip before the traits. */
export const FEAT_RARITY_MESSAGES: Readonly<Record<Exclude<Rarity, typeof Rarity.Common>, string>> = {
  [Rarity.Uncommon]: 'rules.featPicker.rarity.uncommon',
  [Rarity.Rare]: 'rules.featPicker.rarity.rare',
  [Rarity.Unique]: 'rules.featPicker.rarity.unique',
};
