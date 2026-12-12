import * as z from 'zod';

import type { JsonValue } from '../json-bounds';
import { Predicate, PredicateStatement } from '../predicate';
import { flattenPredicate } from '../predicate-table';
import type { PredicateTableJson } from '../predicate-table';
import { RuleElement } from '../rule-element';
import { ContentEntry } from '../typed-content-entry';
import type { RuleJson } from './rule-json';

/** A predicate written in Foundry's nested spelling, as the table it is stored as. */
export function predicateTable(tree: JsonValue): PredicateTableJson {
  return flattenPredicate(tree) ?? { nodes: [], roots: [] };
}

/** A predicate written in Foundry's nested spelling, parsed. */
export function predicateFrom(tree: JsonValue): Predicate {
  return Predicate.parse(predicateTable(tree));
}

/** One statement written in Foundry's nested spelling, parsed. */
export function statementFrom(tree: JsonValue): PredicateStatement {
  return PredicateStatement.parse(predicateTable([tree]));
}

/** Parsed entries back as the JSON a pack stores, to define a pack from them. */
export function encodedEntries(entries: ReadonlyArray<ContentEntry>): ReadonlyArray<z.input<typeof ContentEntry>> {
  return entries.map((entry) => z.encode(ContentEntry, entry));
}

/** A parsed rule element back as the JSON a pack stores, to place it in play through a builder that parses. */
export function encodedRule(element: RuleElement): RuleJson {
  // oxlint-disable-next-line typescript/no-unsafe-assignment, unicorn/prefer-structured-clone -- the round trip drops the undefined the encoded type allows
  const json: RuleJson = JSON.parse(JSON.stringify(z.encode(RuleElement, element)));

  return json;
}
