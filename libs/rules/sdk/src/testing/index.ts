/**
 * Test-only builders and fakes. Import from `@pioneer/rules/sdk/testing` in
 * tests; never from production code (kept out of the main barrel).
 */
export { ContentPackBuilder } from './content-pack-builder';

export type { MagicItemFields, RuleJson, Plain, JsonObject, JsonValue } from '@pioneer/rules/core/testing';

export {
  automaticEnding,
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
  richTextJson,
  EntryIdentityJson,
  slugText,
  PLAYER_CORE_PROFICIENCY_BONUS,
  CORE_NAMESPACES,
  plain,
} from '@pioneer/rules/core/testing';

export { fixedContent } from './fixed-content';

export { installRulesFakes } from './fakes';

export { encodedEntries, encodedRule, predicateFrom, predicateTable, statementFrom } from './predicate-from-tree';

export { ruleElementJson } from './rule-element-strike-arbitraries';

export { contentEntryJson } from './content-entry-arbitraries';

export type { PredicateTableJson } from '@pioneer/rules/core';
