import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { TemplateRef } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { List, ListItem, LocaleFormat, Stack, Text, Tone } from '@pioneer/frontier';
import { BulkWeight } from '@pioneer/rules/sdk';
import type { Bulk } from '@pioneer/rules/sdk';
import { message } from '@pioneer/shared/kernel';
import type { MessageDescriptor } from '@pioneer/shared/kernel';

import { ContentPreview } from '../../entry-preview/content-preview.component';
import { InventoryBreaks } from '../inventory-breaks/inventory-breaks.component';
import type { InventoryLine } from '../inventory-line';
import { InventoryLoad } from '../inventory-load/inventory-load.component';
import { BULK_WEIGHT_MESSAGES, InventoryMessage, RESIZED_MESSAGES } from '../inventory-messages';
import { InventoryNote } from '../inventory-note/inventory-note.component';
import type { LineNote } from '../inventory-note/inventory-note.component';
import { RuneBadges } from '../rune-badge/rune-badges.component';
import { injectRunedName } from '../rune-name';

/** What the caller shows beside each line: the line's edits. */
export interface InventoryLineContext {
  readonly $implicit: InventoryLine;
}

/** Bulk as shown: "Bulk {bulk}" or "Bulk {bulk} per {count}", around "1", "L" or "—". */
interface ShownBulk {
  readonly key: string;
  readonly value: MessageDescriptor;
  readonly per: string | undefined;
}

/** A line as shown: its name, or what stands in for content that's gone, and its numbers formatted. */
interface ShownLine {
  readonly name: string | undefined;
  readonly nameTone: Tone;
  /** The content's name beside a name the player gave, with its runes. */
  readonly contentName: string | undefined;
  readonly quantity: string;
  readonly bulk: ShownBulk | undefined;
  /** How it is carried, when that says more than its group: the hands it is held in, and whether it is invested. */
  readonly notes: ReadonlyArray<LineNote>;
}

/**
 * One item: its name with its runes (and the content's, when the player renamed it), how many, the hands it is held in, whether it
 * is invested, its Bulk, then whatever the caller puts beside it, and what it holds beneath it.
 */
@Component({
  selector: 'pio-inventory-row',
  imports: [
    ContentPreview,
    InventoryBreaks,
    InventoryLoad,
    InventoryNote,
    List,
    ListItem,
    NgTemplateOutlet,
    RuneBadges,
    Stack,
    Text,
    TranslocoPipe,
  ],
  templateUrl: './inventory-row.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryRow {
  public readonly line = input.required<InventoryLine>();
  /** Shown beside the line, and beside each line it holds. */
  public readonly actions = input<TemplateRef<InventoryLineContext> | undefined>(undefined);

  readonly #format = inject(LocaleFormat);
  readonly #runedName = injectRunedName();
  protected readonly Message = InventoryMessage;
  protected readonly shown = computed((): ShownLine => {
    const {
      name,
      contentName,
      runes,
      quantity,
      bulk,
      bulkPer,
      hands,
      invested,
      melded,
      resizedTo,
      keyItem,
      keyItemLink,
    } = this.line();

    const named = this.#runedName();

    return {
      name: name === undefined || contentName !== undefined ? name : named(name, runes),
      nameTone: name === undefined ? Tone.Subtle : Tone.Default,
      contentName: contentName === undefined ? undefined : named(contentName, runes),
      quantity: this.#format.number(quantity),
      bulk: bulk === undefined ? undefined : this.#bulk(bulk, bulkPer),
      notes: [
        ...(hands === undefined ? [] : [{ message: message(InventoryMessage.Hands, { count: hands }) }]),
        ...(invested ? [{ message: message(InventoryMessage.Invested) }] : []),
        ...(melded === true ? [{ message: message(InventoryMessage.Melded) }] : []),
        ...(resizedTo === undefined ? [] : [{ message: message(RESIZED_MESSAGES[resizedTo]) }]),
        ...(keyItem ? [{ message: message(InventoryMessage.KeyItem), link: keyItemLink }] : []),
      ],
    };
  });

  #bulk(bulk: Bulk, per: number | undefined): ShownBulk {
    const value =
      bulk === BulkWeight.Negligible || bulk === BulkWeight.Light
        ? message(BULK_WEIGHT_MESSAGES[bulk])
        : message(InventoryMessage.BulkCount, { count: this.#format.number(bulk) });

    return per === undefined
      ? { key: InventoryMessage.Bulk, value, per: undefined }
      : { key: InventoryMessage.BulkPer, value, per: this.#format.number(per) };
  }
}
