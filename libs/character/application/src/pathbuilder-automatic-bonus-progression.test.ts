import { describe, expect, test } from 'bun:test';

import { mordredExport } from '@pioneer/interop/pathbuilder/testing';
import { ContentRegistry } from '@pioneer/rules/sdk';
import { ContentPackBuilder } from '@pioneer/rules/sdk/testing';

import { automaticBonusProgressionVariant } from './pathbuilder-automatic-bonus-progression';
import { readExport } from './pathbuilder-import';

const registry = new ContentRegistry();

registry.register(
  new ContentPackBuilder().withId('core-rules').withVariantRuleElements('automatic-bonus-progression', [], []).build(),
);

const mordred = readExport(mordredExport);

function withMods(mods: Readonly<Record<string, Readonly<Record<string, number>>>>): string | undefined {
  const value = { ...mordred, reported: { ...mordred.reported, mods } };

  return automaticBonusProgressionVariant(value, registry)?.definition.slug.toString();
}

describe('the Automatic Bonus Progression variant an import asks for', () => {
  test('is wanted when the export lists Potency Bonus mods', () => {
    expect(withMods({ Perception: { 'Potency Bonus': 1 } })).toBe('variant-rule:automatic-bonus-progression');
  });

  test('is not wanted when no mod is a Potency Bonus', () => {
    expect(withMods({ Athletics: { 'Untyped Bonus': 1 } })).toBeUndefined();
  });

  test('is not wanted without mods', () => {
    expect(withMods({})).toBeUndefined();
  });

  test('is not wanted when no pack defines the variant', () => {
    expect(automaticBonusProgressionVariant(mordred, new ContentRegistry())).toBeUndefined();
  });
});
