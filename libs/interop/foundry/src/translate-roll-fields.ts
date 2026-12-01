import { RuleElementKey } from '@pioneer/rules/sdk';

/** The check-shaping elements, which read a `selector` as `selectors` and share `type` and `removeAfterRoll`. */
const ROLL_KEYS: ReadonlySet<string> = new Set([
  RuleElementKey.AdjustDegreeOfSuccess,
  RuleElementKey.RollTwice,
  RuleElementKey.SubstituteRoll,
]);

/** Foundry's plural check types, in the singular Pioneer uses. */
const CHECK_TYPES: ReadonlyMap<string, string> = new Map([
  ['saves', 'save'],
  ['skills', 'skill'],
]);

/** Fields of a `SubstituteRoll` that only name or label it: the `slug` already names the choice. */
const SUBSTITUTE_DISPLAY_FIELDS: ReadonlySet<string> = new Set(['label', 'effectType']);

/**
 * An `AdjustDegreeOfSuccess`, `RollTwice` or `SubstituteRoll` with Foundry's `type` as `checkType`, and
 * `removeAfterRoll` (`true`, or `if-enabled` for a toggled effect) as `endsAfterRoll`; `removeAfterRoll: false` is
 * Foundry's default and is dropped. A `SubstituteRoll` drops its `label` and `effectType`; any other element as it is.
 */
export function withRollFields(raw: unknown): unknown {
  if (
    typeof raw !== 'object' ||
    raw === null ||
    !('key' in raw) ||
    typeof raw.key !== 'string' ||
    !ROLL_KEYS.has(raw.key)
  ) {
    return raw;
  }

  const isSubstitute = raw.key === RuleElementKey.SubstituteRoll;

  const renamed = Object.entries(raw)
    .filter(([field, value]) => !(field === 'removeAfterRoll' && value === false))
    .filter(([field]) => !(isSubstitute && SUBSTITUTE_DISPLAY_FIELDS.has(field)))
    .map(([field, value]) => {
      if (field === 'type') {
        return ['checkType', typeof value === 'string' ? (CHECK_TYPES.get(value) ?? value) : value];
      }

      if (field === 'removeAfterRoll') {
        return ['endsAfterRoll', value === 'if-enabled' ? true : value];
      }

      return [field, value];
    });

  return Object.fromEntries(renamed);
}
