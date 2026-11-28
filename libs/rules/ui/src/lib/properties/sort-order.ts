/**
 * What a row with nothing to compare sorts by: before every other value, a creature's level of -1 included. Every
 * kind and column that sorts a missing value uses it, so an empty cell sorts first alike everywhere.
 */
export const NOTHING_TO_SORT = Number.NEGATIVE_INFINITY;

/** The order of two numbers, for a kind that compares by value. */
export function compareNumbers(left: number, right: number): number {
  if (left < right) {
    return -1;
  }

  return left > right ? 1 : 0;
}
