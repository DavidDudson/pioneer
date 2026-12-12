import { EffectInstanceId } from '@pioneer/character/domain';
import { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder } from '@pioneer/rules/rule-elements/testing';
import { ActionCost, ContentId, ContentKind, SpellRank } from '@pioneer/rules/sdk';
import type { ActionUse } from '@pioneer/rules/ui';
import { newId } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { spendOf } from './sheet-spender';

const pack = new ContentPackBuilder()
  .withId('player-core')
  .withSpell('barrier', { rank: 2, traditions: [], duration: { type: 'sustained' } });

const registry = new ContentRegistry();

registry.register(pack.build());

const BARRIER = ContentId.parse(pack.idOf(ContentKind.Spell, 'barrier'));

/** A use of `id` for one action, paying `slot` when it names one. */
function useOf(id: ContentId, slot?: string): ActionUse {
  const payment = slot === undefined ? undefined : { slot };

  return { line: { id, name: 'Use', cost: ActionCost.One, payment }, actions: undefined };
}

describe(spendOf, () => {
  it('spends a sustained spell cast from a slot at the rank of the slot', () => {
    const spend = spendOf(registry, useOf(BARRIER, 'wizard:4'));
    expect(spend).toMatchObject({ action: BARRIER, slot: 'wizard:4', spell: { kind: 'cast', rank: 4 } });
  });

  it('spends a sustained cantrip-like cast with no slot at the rank its content gives', () => {
    expect(spendOf(registry, useOf(BARRIER))).toMatchObject({ spell: { kind: 'cast', rank: 2 } });
  });

  it('spends an action that is no spell without an active spell, whatever the registry holds', () => {
    const action = ContentId.parse(newId());
    const spend = spendOf(registry, useOf(action));
    expect(spend).toMatchObject({ action, cost: { kind: 'actions', count: 1 } });
    expect(spend).not.toHaveProperty('spell');
  });

  it('spends an action when the registry has no spells at all', () => {
    const none = new ContentRegistry();
    const action = ContentId.parse(newId());
    expect(spendOf(none, useOf(action))).toBeDefined();
  });
});

describe('spendOf with a form', () => {
  it('carries the form a cast puts on the character, so the cast is one spend', () => {
    const apply = { id: EffectInstanceId.parse(newId()), effect: BARRIER, rank: SpellRank.parse(2) };
    expect(spendOf(registry, useOf(BARRIER, 'wizard:2'), { apply })).toMatchObject({ apply });
  });
});

describe('spendOf for an activation with an effect', () => {
  it('puts the effect on the character in the same spend, so taking the spend back removes it', () => {
    const effect = ContentId.parse(newId());

    const spend = spendOf(registry, {
      line: { id: BARRIER, name: 'Go Invisible', cost: ActionCost.One, applies: effect },
      actions: undefined,
    });

    expect(spend).toMatchObject({ apply: { effect } });
  });

  it('puts nothing on the character for an activation with no effect', () => {
    expect(spendOf(registry, useOf(BARRIER))).not.toHaveProperty('apply');
  });
});

describe('spendOf for breath', () => {
  it('marks a spell cast, which costs a character holding its breath an extra round', () => {
    expect(spendOf(registry, useOf(BARRIER, 'wizard:2'))).toMatchObject({ cast: true });
  });

  it('does not mark an action that is no spell', () => {
    const action = ContentId.parse(newId());

    expect(spendOf(registry, useOf(action))).not.toHaveProperty('cast');
  });
});

describe('spendOf for a staff', () => {
  const STAFF = '33333333-3333-4333-8333-333333333333';

  const staffUse: ActionUse = {
    line: { id: BARRIER, name: 'Barrier', cost: ActionCost.Two, payment: { staff: { item: STAFF, spell: BARRIER } } },
    actions: undefined,
  };

  it('records the staff cast, so taking the spend back gives the charges back', () => {
    expect(spendOf(registry, staffUse)).toMatchObject({ action: BARRIER, staff: { item: STAFF, spell: BARRIER } });
  });

  it('is not marked as a spell of the character’s own', () => {
    expect(spendOf(registry, staffUse)).not.toHaveProperty('cast');
  });

  it('records the slot a cast paid with, so taking the spend back gives the slot back with the charges', () => {
    const slotted: ActionUse = {
      ...staffUse,
      line: { ...staffUse.line, payment: { staff: { item: STAFF, spell: BARRIER, slot: 'wizard:2' } } },
    };

    expect(spendOf(registry, slotted)).toMatchObject({
      action: BARRIER,
      staff: { item: STAFF, spell: BARRIER, slot: 'wizard:2' },
    });
  });
});
