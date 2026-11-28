import type { Price } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { ItemTableSchema } from './item-table-schema';
import type { ActionKind } from './picker-cell-messages';
import { RulesTableSchema } from './rules-table-schema';

interface Row {
  readonly actions: ActionKind;
  readonly level: number;
  readonly price: Price | undefined;
}

const header = 'Header';

describe('rules table schemas', () => {
  it('chains the shared steps with the generic ones', () => {
    const columns = new RulesTableSchema<Row>()
      .addText({ id: 'level-text', header, value: (row) => row.level })
      .addActions({ id: 'actions', header, value: (row) => row.actions })
      .addLevel({ id: 'level', header, value: (row) => row.level })
      .build();

    expect(columns.map((column) => column.id)).toStrictEqual(['level-text', 'actions', 'level']);
  });

  it('keeps a kind of row typed through the chain', () => {
    const columns = new ItemTableSchema<Row>()
      .addPrice({ id: 'price', header, value: (row) => row.price })
      .addLevel({ id: 'level', header, value: (row) => row.level })
      .build();

    expect(columns.map((column) => column.id)).toStrictEqual(['price', 'level']);
  });
});
