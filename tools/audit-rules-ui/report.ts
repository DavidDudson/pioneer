import type { KeyRow, UnreadField } from './presentation.ts';
import { Bucket } from './tally.ts';
import type { Row, Tally } from './tally.ts';

export interface ReportInput {
  readonly summary: string;
  readonly backlog: Tally;
  readonly content: Tally;
  readonly keys: ReadonlyArray<KeyRow>;
  readonly fields: ReadonlyArray<UnreadField>;
  readonly top: number;
}

type Cell = number | string;

function escapeCell(cell: Cell): string {
  return String(cell)
    .replaceAll('|', String.raw`\|`)
    .replaceAll('\n', ' ');
}

function table(title: string, headers: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<Cell>>): string {
  const body =
    rows.length === 0
      ? ['_none_']
      : [
          `| ${headers.join(' | ')} |`,
          `| ${headers.map(() => '---').join(' | ')} |`,
          ...rows.map((row) => `| ${row.map((cell) => escapeCell(cell)).join(' | ')} |`),
        ];

  return ['', `### ${title}`, '', ...body].join('\n');
}

function counted(title: string, rows: ReadonlyArray<Row>, top: number): string {
  return table(
    title,
    ['name', 'entries', 'examples'],
    rows.slice(0, top).map((row) => [row.name, row.entries, row.examples.join(', ')]),
  );
}

function contentSection({ backlog, content, top }: ReportInput): Array<string> {
  return [
    '## Class 1: content gaps (ranked by entries affected)',
    counted('Foundry rule elements no translator covers (import backlog)', backlog.rows(Bucket.Rule), top),
    counted('Fields the kind data has no place for (import backlog)', backlog.rows(Bucket.Field), top),
    counted('Traits outside the vocabulary (import backlog)', backlog.rows(Bucket.Trait), top),
    counted('Text, enrichers and markup left unresolved (import backlog)', backlog.rows(Bucket.Text), top),
    counted('References and links to entries left out (import backlog)', backlog.rows(Bucket.Reference), top),
    counted('Entries left out of their pack, by reason', backlog.rows(Bucket.LeftOut), top),
    counted('Vocabulary items that do not translate', backlog.rows(Bucket.Vocabulary), top),
    counted(
      'Selectors in modifier rules that no statistic, domain or engine module defines',
      content.rows(Bucket.Selector),
      top,
    ),
    counted(
      'Situational roll options nothing sets (claimed by hand per roll, never derived)',
      content.rows(Bucket.Option),
      top,
    ),
  ];
}

function presentationSection({ keys, fields }: ReportInput): Array<string> {
  const unevaluated = keys.filter((row) => !row.evaluated && row.entries > 0);
  const unsummarised = keys.filter((row) => row.notSummarised && row.entries > 0);

  return [
    '## Class 2: presentation gaps (ranked by entries using the element)',
    table(
      'Rule elements no engine module evaluates',
      ['key', 'entries', 'rules', 'examples'],
      unevaluated.map((row) => [row.key, row.entries, row.rules, row.examples.join(', ')]),
    ),
    table(
      'Engine output fields nothing outside the engine reads',
      ['module', 'type', 'field', 'read by presentation'],
      fields.map((field) => [field.module, field.type, field.field, field.readByPresentation ? 'yes' : 'no']),
    ),
    table(
      'Statistic-changing elements the entry preview cannot word ("not summarised")',
      ['key', 'entries', 'rules', 'examples'],
      unsummarised.map((row) => [row.key, row.entries, row.rules, row.examples.join(', ')]),
    ),
  ];
}

export function renderReport(input: ReportInput): string {
  return [
    '# Rules-to-UI audit',
    '',
    input.summary,
    '',
    ...contentSection(input),
    '',
    ...presentationSection(input),
  ].join('\n');
}
