# 0094. Predicates are stored as node tables and read as trees

- Status: Accepted
- Date: 2026-12-12
- Amends: [0002](0002-three-valued-predicates.md)

## Context

[0002](0002-three-valued-predicates.md) kept Foundry's nested predicate spelling as the stored form, so a predicate
was a recursive schema (`z.lazy`). zod's `z.compile` refuses any schema with a reference cycle, so
`ContentEntry` and `ContentPackSchema` could never compile and every pack parse ran on the slow runtime parser.

## Decision

- A stored predicate is a flat table `{ nodes, roots }`. Each node is a roll option, a comparison, or a compound that
  names its children by position; a child sits before its parent and is used once. `roots` are the statements that
  must all hold. A rule element's single statement is a table with one root.
- The schema is a `z.codec` over that table: parsing builds the same tree types the engine already reads, and
  encoding flattens them. Nothing that evaluates a predicate changes.
- The reader is iterative and keeps the depth bound (`PREDICATE_DEPTH_MAX`) and its message keys.
- Foundry and the importer still speak the nested spelling. The importer converts at its boundary
  (`flattenPredicate`, `tabledRule`), so Foundry in, Pioneer out. The backlog files keep Foundry's raw JSON.
- No migration: packs are regenerated, and there is no production data.

## Consequences

- Predicate schemas have no cycle, so they can be compiled; rich text follows in the next layer.
- Content JSON that holds a predicate is a table. Fixtures written as trees go through `predicateTable` or
  `encodedRule` in the SDK's testing entry.
- A tree is never parsed directly: a parsed value is encoded first.
