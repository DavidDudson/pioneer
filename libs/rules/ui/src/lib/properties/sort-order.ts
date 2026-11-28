/** What a missing value sorts by: before every other value, a creature's level of -1 included. */
export const NOTHING_TO_SORT = Number.NEGATIVE_INFINITY;

/** The order of two numbers, for a kind that compares by value. */
export function compareNumbers(left: number, right: number): number {
  if (left < right) {
    return -1;
  }

  return left > right ? 1 : 0;
}
