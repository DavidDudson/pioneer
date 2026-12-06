import type { FacetDefinition, FilterState, QueryParams, SlotKey } from '@pioneer/rules/sdk';
import { facetLink } from '@pioneer/rules/ui';
import * as z from 'zod';

/** A param of the link and what it holds; `undefined` clears it. */
export interface SlotParam {
  readonly name: string;
  readonly text: string | undefined;
}

/** A slot's filters are one param, `f.<slot>`, so each picker keeps its own in the URL: the bar's link text, or `all`. */
function slotParam(slot: SlotKey): string {
  return `f.${slot}`;
}

/** The text under a slot's param, the router giving an array when it repeats. */
function paramText(params: QueryParams, slot: SlotKey): string | undefined {
  const value = params[slotParam(slot)];
  const first: unknown = Array.isArray(value) ? value[0] : value;
  const text = z.string().safeParse(first);

  return text.success ? text.data : undefined;
}

/** A slot's param holds this when the player asked for every entry, so a reload or a link keeps it. */
const EVERYTHING = 'all';

/** The filters `slot` has in the URL; empty when it has none, so the picker opens on its preset. */
export function slotFilterFromQuery(
  params: QueryParams,
  slot: SlotKey,
  facets: ReadonlyArray<FacetDefinition>,
): FilterState {
  const text = paramText(params, slot);

  return text === undefined ? new Map() : facetLink(facets).fromText(text);
}

/** The query param that puts `state` in the URL for `slot`; none for a state that keeps everything. */
export function slotFilterToQuery(
  state: FilterState,
  slot: SlotKey,
  facets: ReadonlyArray<FacetDefinition>,
): SlotParam {
  const text = facetLink(facets).toText(state);

  return { name: slotParam(slot), text: text === '' ? undefined : text };
}

/** Whether the URL asks `slot`'s picker to show everything rather than open on its preset. */
export function slotEverythingFromQuery(params: QueryParams, slot: SlotKey): boolean {
  return paramText(params, slot) === EVERYTHING;
}

/** The query param that asks `slot`'s picker to show everything, or clears the ask. */
export function slotEverythingToQuery(slot: SlotKey, on: boolean): SlotParam {
  return { name: slotParam(slot), text: on ? EVERYTHING : undefined };
}
