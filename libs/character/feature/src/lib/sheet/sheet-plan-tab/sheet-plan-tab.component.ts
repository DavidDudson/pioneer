import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  ANCESTRY_SLOT,
  BACKGROUND_SLOT,
  CharacterName,
  CharacterPatchField,
  CLASS_SLOT,
  HERITAGE_SLOT,
  SECOND_CLASS_SLOT,
  SheetMode,
} from '@pioneer/character/domain';
import {
  Alert,
  AsyncData,
  AsyncPending,
  AsyncRegion,
  Button,
  Card,
  CardContent,
  Grid,
  Heading,
  InlineEditor,
  InlineField,
  Responsive,
  Section,
  SectionBody,
  Stack,
  TextInput,
} from '@pioneer/frontier';
import { ChoiceValue } from '@pioneer/rules/rule-elements';
import { AncestryId } from '@pioneer/rules/sdk';
import {
  ANCESTRY_PICKER_COLUMNS,
  ANCESTRY_PROPERTIES,
  AttributesView,
  BACKGROUND_PICKER_COLUMNS,
  BACKGROUND_PROPERTIES,
  HERITAGE_PICKER_COLUMNS,
  HERITAGE_PROPERTIES,
  TablePicker,
} from '@pioneer/rules/ui';

import { AncestryOptions } from '../../data/ancestry-options';
import { ImportResult } from '../import-reports/import-result/import-result.component';
import { SheetClassFields } from '../sheet-class-fields/sheet-class-fields.component';
import { sheetField } from '../sheet-field';
import { SheetLevelPlan } from '../sheet-level-plan/sheet-level-plan.component';
import { SheetLevelTabs } from '../sheet-level-tabs/sheet-level-tabs.component';
import { injectOriginRows } from '../sheet-origin-rows';
import { SheetRuleBreaks } from '../sheet-rule-breaks/sheet-rule-breaks.component';
import { SheetSectionTabs } from '../sheet-section-tabs/sheet-section-tabs.component';
import {
  BASE_LEVEL,
  levelOfPath,
  sectionPath,
  SHEET_LEVELS,
  SHEET_SECTIONS,
  SHEET_TAB_SECTIONS,
  shownSection,
} from '../sheet-sections';
import type { SheetSection } from '../sheet-sections';
import { SheetState } from '../sheet-state';
import { rememberTab } from '../sheet-tab';
import { SheetUnenabledContent } from '../sheet-unenabled-content/sheet-unenabled-content.component';

/** A level 1 to 20 on show, with the section whose heading names it. */
interface PlannedLevel {
  readonly level: number;
  readonly section: SheetSection;
}

/** Focuses an inline field by its read view's button, which scrolls it into view. */
function focusField(field: ElementRef<HTMLElement>): void {
  field.nativeElement.querySelector<HTMLElement>('button')?.focus();
}

/**
 * The Plan tab: who the character is mechanically. Its identity pickers, and the attributes worked out from the
 * origin boosts with the boosts still to place; the levels' tabs hold the rest. A
 * just-imported character's report shows first, and a heritage the last edit cleared is named until dismissed.
 */
@Component({
  selector: 'pio-sheet-plan-tab',
  imports: [
    SheetSectionTabs,
    Responsive,
    SheetLevelTabs,
    AsyncData,
    AsyncPending,
    AsyncRegion,
    AttributesView,
    Button,
    Card,
    CardContent,
    Grid,
    Heading,
    TablePicker,
    ImportResult,
    InlineField,
    Alert,
    Section,
    SectionBody,
    SheetClassFields,
    SheetLevelPlan,
    SheetRuleBreaks,
    SheetUnenabledContent,
    Stack,
    TextInput,
    TranslocoPipe,
    InlineEditor,
  ],
  templateUrl: './sheet-plan-tab.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetPlanTab {
  protected readonly ancestryProperties = ANCESTRY_PROPERTIES;
  protected readonly ancestryColumns = ANCESTRY_PICKER_COLUMNS;
  protected readonly heritageProperties = HERITAGE_PROPERTIES;
  protected readonly heritageColumns = HERITAGE_PICKER_COLUMNS;
  protected readonly backgroundProperties = BACKGROUND_PROPERTIES;
  protected readonly backgroundColumns = BACKGROUND_PICKER_COLUMNS;
  readonly #injector = inject(Injector);
  private readonly identity = viewChild.required<string, ElementRef<HTMLElement>>('identity', { read: ElementRef });
  private readonly heritageField = viewChild.required<string, ElementRef<HTMLElement>>('heritageField', {
    read: ElementRef,
  });
  protected readonly sheet = inject(SheetState);
  protected readonly store = this.sheet.store;
  protected readonly ancestries = inject(AncestryOptions);
  protected readonly picks = this.sheet.picks;
  protected readonly registry = this.sheet.registry;
  protected readonly entryNames = this.picks.entryNames;
  protected readonly sections = SHEET_SECTIONS;
  /** The section the route names, bound from the route's `:section` parameter. */
  public readonly section = input<string>();
  protected readonly sectionOrder = SHEET_TAB_SECTIONS[SheetMode.Plan];
  protected readonly shown = shownSection(this.sectionOrder, this.section);
  /** The level the route names, or undefined while a side panel is open instead. */
  protected readonly shownLevel = computed((): number | undefined => {
    const section = this.shown();

    return section === undefined ? undefined : levelOfPath(sectionPath(section));
  });
  /** The level 1 to 20 on show, which has the level plan in place of the base character. */
  protected readonly plannedLevel = computed((): PlannedLevel | undefined => {
    const level = this.shownLevel();
    const section = SHEET_LEVELS.find((candidate) => levelOfPath(sectionPath(candidate)) === level);

    return level === undefined || level === BASE_LEVEL || section === undefined ? undefined : { level, section };
  });
  protected readonly baseLevel = BASE_LEVEL;

  protected readonly name = sheetField<string>(this.sheet.character, {
    read: (character) => character.name,
    empty: '',
    schema: CharacterName,
    save: async (value) => this.store.patch({ field: CharacterPatchField.Name, value: CharacterName.parse(value) }),
  });
  protected readonly ancestry = sheetField<string | undefined>(this.sheet.character, {
    read: (character) => character.ancestry,
    empty: undefined,
    schema: AncestryId,
    save: async (value) => this.store.selectSlot(ANCESTRY_SLOT, ChoiceValue.parse(AncestryId.parse(value))),
    format: (value) => this.ancestries.name(value),
  });
  protected readonly origins = injectOriginRows(this.sheet);
  protected readonly heritageOptions = this.picks.rootOptions(HERITAGE_SLOT);
  protected readonly heritage = this.picks.rootField(HERITAGE_SLOT, this.heritageOptions);
  protected readonly backgroundOptions = this.picks.rootOptions(BACKGROUND_SLOT);
  protected readonly background = this.picks.rootField(BACKGROUND_SLOT, this.backgroundOptions);
  protected readonly classOptions = this.picks.rootOptions(CLASS_SLOT);
  protected readonly characterClass = this.picks.rootField(CLASS_SLOT, this.classOptions);
  protected readonly secondClassOptions = this.picks.rootOptions(SECOND_CLASS_SLOT);
  protected readonly secondClass = this.picks.rootField(SECOND_CLASS_SLOT, this.secondClassOptions);
  /** The heritage the last edit cleared, by name, until dismissed. */
  protected readonly cleared = computed(() =>
    this.store.cleared().map((pick) => ({ key: pick.key, name: pick.selectionName ?? pick.selection })),
  );

  public constructor() {
    rememberTab(SheetMode.Plan);
    this.sheet.timelineWanted.set(true);
  }

  /** Dismissing removes the focused Dismiss button with the notice, so focus moves to the heritage picker it names. */
  protected dismissCleared(): void {
    this.store.dismissCleared();
    afterNextRender(
      () => {
        focusField(this.heritageField());
      },
      { injector: this.#injector },
    );
  }

  /**
   * Dismissing removes the focused Dismiss button with the report, so focus moves to the first identity field rather
   * than falling to the page body.
   */
  protected dismissImportReport(): void {
    this.store.dismissImportReport();
    afterNextRender(
      () => {
        this.identity().nativeElement.querySelector<HTMLElement>('button')?.focus();
      },
      { injector: this.#injector },
    );
  }
}
