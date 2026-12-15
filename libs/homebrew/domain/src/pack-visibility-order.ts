import { PackVisibility } from '@pioneer/rules/rule-elements';

/** From the fewest people who can read a pack to the most. */
const NARROWEST_FIRST: ReadonlyArray<PackVisibility> = [
  PackVisibility.Private,
  PackVisibility.Campaign,
  PackVisibility.Public,
];

/** Whether more people can read a pack set to `visibility` than one set to `than`. */
export function isWiderThan(visibility: PackVisibility, than: PackVisibility): boolean {
  return NARROWEST_FIRST.indexOf(visibility) > NARROWEST_FIRST.indexOf(than);
}
