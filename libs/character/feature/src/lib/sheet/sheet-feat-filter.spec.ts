import { CommonFacet, facetsFor, SlotKey } from '@pioneer/rules/sdk';
import type { QueryParams } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import {
  slotEverythingFromQuery,
  slotEverythingToQuery,
  slotFilterFromQuery,
  slotFilterToQuery,
} from './sheet-feat-filter';
import type { SlotParam } from './sheet-feat-filter';

const FACETS = facetsFor(['feat']);
const ONE = SlotKey.parse('class-feat:1');
const TWO = SlotKey.parse('class-feat:2');

/** The params as the router would hand them back. */
const asParams = ({ name, text }: SlotParam): QueryParams => ({ [name]: text });

describe('slot filters in the URL', () => {
  it('reads only the filters of its own slot', () => {
    const params = { 'f.class-feat:1': 'traits:fighter', 'f.class-feat:2': 'traits:wizard' };

    expect(slotFilterToQuery(slotFilterFromQuery(params, ONE, FACETS), ONE, FACETS).text).toBe('traits:fighter');
    expect(slotFilterFromQuery(params, TWO, FACETS).size).toBe(1);
    expect(slotFilterFromQuery({ 'f.traits': 'rogue' }, ONE, FACETS).size).toBe(0);
  });

  it('clears the slot param for a state that keeps everything', () => {
    expect(slotFilterToQuery(new Map(), ONE, FACETS)).toStrictEqual({ name: 'f.class-feat:1', text: undefined });
  });

  it('round-trips a range through the URL', () => {
    const state = slotFilterFromQuery({ 'f.class-feat:1': 'level:..3' }, ONE, FACETS);

    expect(state.has(CommonFacet.Level)).toBe(true);
    const written = asParams(slotFilterToQuery(state, ONE, FACETS));

    expect(slotFilterFromQuery(written, ONE, FACETS)).toStrictEqual(state);
  });

  it('keeps the ask to show everything per slot, and reads it as no filters', () => {
    const query = asParams(slotEverythingToQuery(ONE, true));

    expect(slotEverythingFromQuery(query, ONE)).toBe(true);
    expect(slotEverythingFromQuery(query, TWO)).toBe(false);
    const cleared = asParams(slotEverythingToQuery(ONE, false));

    expect(slotEverythingFromQuery(cleared, ONE)).toBe(false);
    expect(slotFilterFromQuery(query, ONE, FACETS).size).toBe(0);
  });
});
