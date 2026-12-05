import { computed, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { SheetMode } from '@pioneer/character/domain';

import { CharacterCompanionStore } from '../data/character-companion-store';
import { liveAnimalCompanions } from './sheet-companion';
import { liveFamiliar } from './sheet-familiar';
import { SHEET_SECTIONS, SHEET_TAB_SECTIONS, shownSectionOf } from './sheet-sections';
import type { SheetSection } from './sheet-sections';

/** What the Encounter tab lays out: every section, the ones it lists in its section tabs, and the one the route names. */
export interface EncounterSections {
  readonly sections: typeof SHEET_SECTIONS;
  readonly order: Signal<ReadonlyArray<SheetSection>>;
  readonly shown: Signal<SheetSection | undefined>;
}

/**
 * The Encounter tab's sections. The Familiar and Companion sections are listed only while the character has one, so no tab is
 * empty. Call in an injection context.
 */
export function encounterSections(path: Signal<string | undefined>): EncounterSections {
  const companions = inject(CharacterCompanionStore);

  const order = computed((): ReadonlyArray<SheetSection> => {
    const held = companions.companions.data()?.companions ?? [];
    const hasFamiliar = liveFamiliar(held) !== undefined;
    const hasCompanion = liveAnimalCompanions(held).length > 0;

    return SHEET_TAB_SECTIONS[SheetMode.Encounter].filter(
      (section) =>
        (hasFamiliar || section.anchor !== SHEET_SECTIONS.familiar.anchor) &&
        (hasCompanion || section.anchor !== SHEET_SECTIONS.companion.anchor),
    );
  });

  return { sections: SHEET_SECTIONS, order, shown: shownSectionOf(order, path) };
}
