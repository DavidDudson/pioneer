import { flattenPredicate } from '@pioneer/rules/sdk';

/** A JSON value a spec or fixture builds: what a request or a reply carries. */
export type JsonValue = string | number | boolean | null | JsonObject | ReadonlyArray<JsonValue>;

/** A JSON object a spec or fixture builds, such as a reply body the server would send. */
export interface JsonObject {
  readonly [key: string]: JsonValue | undefined;
}

/** A rich-text paragraph holding `text`. */
export const paragraph = (text: string): JsonObject => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});

/** A predicate written as trees, as the table content stores it. */
export function predicateJson(statements: ReadonlyArray<JsonValue>): JsonValue {
  return flattenPredicate(statements) ?? { nodes: [], roots: [] };
}
