import { describe, expect, it } from 'vitest';

import {
  missingFromPage,
  openTool,
  pageText,
  pickRowIn,
  present,
  secondTextArea,
  textAreas,
  typeInto,
  typeJson,
} from './playground-harness';

describe('RulesPlaygroundPage grants', () => {
  it('resolves grants from the roots down, with the chain behind each entry', async () => {
    const harness = await openTool('Grants');

    const missing = missingFromPage(harness, [
      'On the character',
      'Reactive Strike',
      'Granted through Fighter → Shield Block (fighter)',
      'Already on the character',
      'Depends on the situation',
      'Climb in forest',
      'It holds when you are in forest.',
    ]);

    expect(missing).toStrictEqual([]);
    expect(pageText(harness)).not.toContain('Battlefield Surveyor');
  });

  it('brings class features in and out as the level changes', async () => {
    const harness = await openTool('Grants');
    const level = present(harness.routeNativeElement?.querySelector<HTMLInputElement>('input[type="number"]'));

    await typeInto(harness, level, '7');
    expect(pageText(harness)).toContain('Battlefield Surveyor');
    expect(pageText(harness)).toContain('self:level:7');

    await typeInto(harness, level, '2');
    expect(pageText(harness)).not.toContain('Battlefield Surveyor');
    expect(pageText(harness)).not.toContain('Bravery');
  });

  it('lists the toggles and every roll option the set derives', async () => {
    const harness = await openTool('Grants');

    const missing = missingFromPage(harness, [
      'Toggles',
      'Slot fighter:7',
      'Roll options the character has',
      'feature:bravery',
    ]);

    expect(missing).toStrictEqual([]);
    expect(pageText(harness)).toContain('self:effect:raise-a-shield');
  });

  it('shows a grant cycle with text from the grants bundle', async () => {
    const harness = await openTool('Grants');
    await typeJson(
      harness,
      '[{ "slug": "fighter", "name": "Fighter", "rules": [{ "key": "GrantItem", "item": "fighter" }] }]',
    );

    expect(pageText(harness)).toContain('Fighter grants itself.');
  });

  it('answers an open choice from its table and grants the pick', async () => {
    const harness = await openTool('Grants');
    expect(pageText(harness)).toContain('Choices to make');

    await pickRowIn(harness, 'Fighter feat (fighter:4)', 'Sudden Charge');

    expect(pageText(harness)).toContain('Picked sudden-charge');
    expect(pageText(harness)).toContain('weapon-group:sword');
    expect(pageText(harness)).not.toContain('Choices to make');
    expect(textAreas(harness).some((area) => area.value.includes('fighter:4 = sudden-charge'))).toBe(true);
  });

  it('says so when a query matches no entry', async () => {
    const harness = await openTool('Grants');
    await typeJson(
      harness,
      '[{ "slug": "fighter", "name": "Fighter", "rules": [{ "key": "ChoiceSet", "flag": "feat", "choices": { "kind": "feat", "filter": { "nodes": ["item:trait:wizard"], "roots": [0] } } }] }]',
    );

    expect(pageText(harness)).toContain('Nothing can be picked for this choice yet.');
  });

  it('sets the value a condition root takes as a roll option', async () => {
    const harness = await openTool('Grants');
    await typeJson(harness, '[{ "slug": "frightened", "name": "Frightened", "kind": "condition", "rules": [] }]');

    const roots = secondTextArea(harness);
    await typeInto(harness, roots, 'frightened 2');

    expect(pageText(harness)).toContain('self:condition:frightened:2');
    expect(roots.getAttribute('aria-invalid')).not.toBe('true');
  });

  it('flags a root that is not a slug', async () => {
    const harness = await openTool('Grants');

    const roots = secondTextArea(harness);
    await typeInto(harness, roots, 'Fighter!');

    expect(pageText(harness)).toContain('Line 1 is not a slug, or a condition’s slug and a whole number from 1.');
    expect(roots.getAttribute('aria-invalid')).toBe('true');
  });
});
