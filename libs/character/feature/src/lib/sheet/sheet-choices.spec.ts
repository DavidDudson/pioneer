import { SlotStatus, SlotSubjectKind } from '@pioneer/character/domain';
import type { CharacterSlot } from '@pioneer/character/domain';
import { grantLookup } from '@pioneer/rules/grants';
import { ChoiceValue, ContentRegistry, putUnsupportedPacks } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder } from '@pioneer/rules/rule-elements/testing';
import {
  ContentId,
  contentId,
  ContentKind,
  ContentLicense,
  contentPackId,
  ContentText,
  EntrySlug,
  PackId,
  SlotKey,
  Take,
} from '@pioneer/rules/sdk';
import type { ChoiceLine } from '@pioneer/rules/ui';
import { message } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { lineOf } from './sheet-choices';

const ENTRY = ContentId.parse(contentId(PackId.parse('player-core'), EntrySlug.parse('feat:domain-initiate')));
const NAME = ContentText.parse('Domain Initiate');
const PROMPT = ContentText.parse('Select a domain.');

function open(take: number | undefined, prompt: ContentText | undefined): CharacterSlot {
  const subject = { kind: SlotSubjectKind.Choice, entry: ENTRY, entryName: NAME, prompt } as const;

  return {
    status: SlotStatus.Open,
    key: SlotKey.parse('slot'),
    subject: take === undefined ? subject : { ...subject, take: Take.parse(take) },
  };
}

describe(lineOf, () => {
  it('labels the first take by its entry and prompt', () => {
    expect(lineOf(open(undefined, PROMPT)).label).toStrictEqual(
      message('rules.choices.slot.choice', { entry: NAME, prompt: PROMPT }),
    );
  });

  it('names the take on a later one', () => {
    expect(lineOf(open(2, PROMPT)).label).toStrictEqual(
      message('rules.choices.slot.choiceTake', { entry: NAME, take: 2, prompt: PROMPT }),
    );
  });

  it('names the take on a later one without a prompt', () => {
    expect(lineOf(open(2, undefined)).label).toStrictEqual(
      message('rules.choices.slot.choiceOfTake', { entry: NAME, take: 2 }),
    );
  });
});

/** The line of a filled choice that picked the one feat of a pack published under `license`, legacy content on. */
function pickedFrom(license: ContentLicense, unsupported = false): ChoiceLine {
  const registry = new ContentRegistry();
  const pack = new ContentPackBuilder().withLicense(license).withFeat('sudden-charge').build();
  registry.register(pack);

  if (unsupported) {
    putUnsupportedPacks(registry, [contentPackId(pack.id)]);
  }

  const lookup = grantLookup(registry, true);
  const [feat] = lookup.ofKind(ContentKind.Feat);

  if (feat === undefined) {
    throw new Error('The test pack holds no feat');
  }

  const slot: CharacterSlot = {
    status: SlotStatus.Filled,
    key: SlotKey.parse('slot'),
    subject: { kind: SlotSubjectKind.Choice, entry: ENTRY, entryName: NAME, prompt: PROMPT },
    selection: feat.id,
    selectionName: feat.name,
  };

  return lineOf(slot, lookup);
}

describe('the pick of a filled choice', () => {
  it('is flagged legacy when its entry is from a pre-remaster book', () => {
    expect(pickedFrom(ContentLicense.Ogl).selection).toStrictEqual({ name: 'Sudden-charge', legacy: true });
  });

  it('is flagged unsupported when its pack is no longer in force', () => {
    expect(pickedFrom(ContentLicense.Orc, true).selection).toStrictEqual({ name: 'Sudden-charge', unsupported: true });
  });

  it('is flagged both when a legacy entry is from an unsupported pack', () => {
    expect(pickedFrom(ContentLicense.Ogl, true).selection).toStrictEqual({
      name: 'Sudden-charge',
      legacy: true,
      unsupported: true,
    });
  });

  it('is not flagged when its entry is remaster', () => {
    expect(pickedFrom(ContentLicense.Orc).selection).toStrictEqual({ name: 'Sudden-charge' });
  });
});

describe('the pick of a legacy entry a remaster entry replaces', () => {
  const legacyBuilder = new ContentPackBuilder().withId('legacy-book').withLicense(ContentLicense.Ogl);
  const legacyId = legacyBuilder.idOf(ContentKind.Feat, 'old-charge');
  const remasterBuilder = new ContentPackBuilder().withId('remaster-book').withLicense(ContentLicense.Orc);
  const remasterId = remasterBuilder.idOf(ContentKind.Feat, 'charge');

  function pickOfLegacy(): ChoiceLine {
    const registry = new ContentRegistry();
    registry.register(legacyBuilder.withFeat('old-charge').build());
    registry.register(remasterBuilder.withFeat('charge', { supersedes: [legacyId] }).build());

    const slot: CharacterSlot = {
      status: SlotStatus.Filled,
      key: SlotKey.parse('slot'),
      subject: { kind: SlotSubjectKind.Choice, entry: ENTRY, entryName: NAME, prompt: PROMPT },
      selection: ChoiceValue.parse(legacyId),
      selectionName: ContentText.parse('Old-charge'),
    };

    return lineOf(slot, grantLookup(registry, true));
  }

  it('names the entries that replace it', () => {
    expect(pickOfLegacy().selection).toStrictEqual({
      name: 'Old-charge',
      legacy: true,
      replacedBy: [{ id: remasterId, name: 'Charge' }],
    });
  });
});
