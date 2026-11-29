import type { Character } from '@pioneer/character/domain';

/** The characters the list shows: the pages loaded so far, how many the server has, and whether a filter narrows them. */
export interface CharacterListShown {
  readonly rows: ReadonlyArray<Character>;
  readonly total: number;
  readonly filtered: boolean;
}
