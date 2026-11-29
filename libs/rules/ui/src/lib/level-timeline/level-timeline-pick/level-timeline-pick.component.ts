import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { InlineEditor, InlineField } from '@pioneer/frontier';
import type { MessageParams } from '@pioneer/shared/kernel';

import { FEAT_PICKER_COLUMNS, FEAT_PROPERTIES } from '../../properties/feat-properties';
import {
  ATTRIBUTE_PICKER_COLUMNS,
  ATTRIBUTE_PROPERTIES,
  SKILL_PICKER_COLUMNS,
  SKILL_PROPERTIES,
} from '../../properties/slot-properties';
import { typedLoreRow } from '../../slot-picker/skill-lore-row';
import type { SkillPickerRow } from '../../slot-picker/slot-picker-row';
import { TablePicker } from '../../table-picker/table-picker.component';
import { LevelTimelineMessage } from '../level-timeline-messages';
import { TimelinePickKind } from '../level-timeline-row';
import type { TimelinePick } from '../level-timeline-row';

/** The inline table that plans one slot ahead: a skill's, a boost's or a feat's, by the kind of the pick. */
@Component({
  selector: 'pio-level-timeline-pick',
  imports: [InlineEditor, InlineField, TablePicker, TranslocoPipe],
  templateUrl: './level-timeline-pick.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LevelTimelinePick {
  public readonly pick = input.required<TimelinePick>();

  protected readonly Message = LevelTimelineMessage;
  protected readonly Kind = TimelinePickKind;
  protected readonly skillProperties = SKILL_PROPERTIES;
  protected readonly skillColumns = SKILL_PICKER_COLUMNS;
  protected readonly attributeProperties = ATTRIBUTE_PROPERTIES;
  protected readonly attributeColumns = ATTRIBUTE_PICKER_COLUMNS;
  protected readonly featProperties = FEAT_PROPERTIES;
  protected readonly featColumns = FEAT_PICKER_COLUMNS;

  readonly #i18n = inject(TranslocoService);

  readonly #say = (key: string, params?: MessageParams): string => this.#i18n.translate(key, params);
  /** One function per rows signal, so the picker is not handed a new one on every check. */
  readonly #loreRows = new WeakMap<object, (query: string) => SkillPickerRow | undefined>();

  /** What typed text adds to a skill table: a Lore of that name, unless a listed skill already has it. */
  protected loreRow(rows: () => ReadonlyArray<SkillPickerRow>): (query: string) => SkillPickerRow | undefined {
    const known = this.#loreRows.get(rows);

    if (known !== undefined) {
      return known;
    }

    const made = (query: string): SkillPickerRow | undefined => typedLoreRow(query, rows(), this.#say);

    this.#loreRows.set(rows, made);

    return made;
  }
}
