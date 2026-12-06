/**
 * Test-only builders and fakes. Import from `@pioneer/rules/sdk/testing` in
 * tests; never from production code (kept out of the main barrel).
 */

export type { MagicItemFields } from './content-pack-fields';

export { automaticEnding } from './condition-endings';

export { installRulesFakes } from './fakes';

export {
  actorFormulaText,
  actorReferencePath,
  itemReferencePath,
  keyPathText,
  knownReferencePath,
  predicateJson,
  predicateStatementJson,
  rollOptionText,
  unknownReferencePath,
  validFormulaText,
} from './arbitraries';

export { richTextJson } from './rich-text-arbitraries';

export { EntryIdentityJson, slugText } from './json-arbitraries';

export { PLAYER_CORE_PROFICIENCY_BONUS } from './proficiency-bonus';

export { CORE_NAMESPACES } from './roll-option-namespaces';

export type { RuleJson } from './rule-json';

export { plain } from './plain';

export type { Plain } from './plain';

export type { JsonObject, JsonValue } from './json-value';

export { skillSelectorText, withTrigger } from './arbitraries';

export {
  ancestryData,
  archetypeData,
  backgroundData,
  classData,
  deityOrPhilosophyData,
  heritageData,
} from './build-kind-arbitraries';

export {
  contentIdJson,
  impliedGrants,
  LIST_MAX,
  onlyLevel1,
  positive,
  withOptional,
  damageType,
  size,
  smallint,
} from './json-arbitraries';

export { effectData, ritualData, spellcastingTraditionData, spellData } from './magic-kind-arbitraries';

export { damageFormulaText } from './rich-text-arbitraries';

export { senseData, statisticData } from './rules-core-kind-arbitraries';

export type {
  ActionFields,
  ClassFeatureFields,
  ClassFields,
  ConditionFields,
  DeityFields,
  SpellFields,
} from './content-pack-fields';
