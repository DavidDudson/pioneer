import type { ValueOf } from '@pioneer/shared/kernel';

/** Who can enable a pack: official packs are public; a homebrew pack starts private to its owner. */
export const PackVisibility = {
  Private: 'private',
  /** Members of the campaigns the pack is enabled in. */
  Campaign: 'campaign',
  Public: 'public',
} as const;

export type PackVisibility = ValueOf<typeof PackVisibility>;
