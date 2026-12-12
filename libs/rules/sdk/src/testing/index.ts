/**
 * Test-only builders and fakes. Import from `@pioneer/rules/sdk/testing` in
 * tests; never from production code (kept out of the main barrel).
 */
export { ContentPackBuilder } from './content-pack-builder';

export type { MagicItemFields } from './content-pack-fields';

export { automaticEnding } from './condition-endings';

export { fixedContent } from './fixed-content';

export { installRulesFakes } from './fakes';

export {
  actorFormulaText,
  actorReferencePath,
  itemReferencePath,
  keyPathText,
  knownReferencePath,
  predicateJson,
  predicateStatementJson,
  predicateTreeJson,
  rollOptionText,
  unknownReferencePath,
  validFormulaText,
} from './arbitraries';

export { encodedEntries, encodedRule, predicateFrom, predicateTable, statementFrom } from './predicate-from-tree';

export { ruleElementJson } from './rule-element-strike-arbitraries';

export { richTextJson } from './rich-text-arbitraries';

export { contentEntryJson } from './content-entry-arbitraries';

export { EntryIdentityJson, slugText } from './json-arbitraries';

export { PLAYER_CORE_PROFICIENCY_BONUS } from './proficiency-bonus';

export { CORE_NAMESPACES } from './roll-option-namespaces';

export type { RuleJson } from './rule-json';

export { plain } from './plain';

export type { Plain } from './plain';

export type { JsonObject, JsonValue } from './json-value';

export type { PredicateTableJson } from '../predicate-table';
