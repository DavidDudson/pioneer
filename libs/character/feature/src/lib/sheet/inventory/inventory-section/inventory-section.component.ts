// oxlint-disable import/max-dependencies -- the rule elements now import from their own library beside the sdk, one more module than before the split
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { Signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { attributeModifiers, itemContent, runeContent } from '@pioneer/character/domain';
import type { InvestedCount, ItemContent, RunedContent } from '@pioneer/character/domain';
import { Alert, AsyncData, AsyncPending, AsyncRegion, Heading, Stack } from '@pioneer/frontier';
import type { AsyncQuery } from '@pioneer/frontier';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { Attribute } from '@pioneer/rules/sdk';
import type { AttributeModifier, Size } from '@pioneer/rules/sdk';
import { BulkView, ENTRY_PREVIEWS, InventoryView, InvestmentsView } from '@pioneer/rules/ui';
import type { CarriedBulk, EntryPreviews, InventoryGroup, Investment } from '@pioneer/rules/ui';

import { CharacterRuleLimitStore } from '../../../data/character-rule-limit-store';
import { CharacterStore } from '../../../data/character-store';
import { CHARACTER_CONTENT_KINDS, injectContentRegistry } from '../../../data/content-registry-query';
import { sheetSectionPreviews } from '../../sheet-section-previews';
import { sheetEquippedRules, sheetHasAutomaticBonusProgression, sheetSlotContent } from '../../sheet-slot-content';
import { CoinsSection } from '../coins-section/coins-section.component';
import { CustomItems } from '../custom-items/custom-items.component';
import { ItemEdits } from '../item-edits/item-edits.component';
import { injectItemNames } from '../item-names';
import { ItemOffer } from '../item-offer/item-offer.component';
import { ItemRuneEdits } from '../item-rune-edits/item-rune-edits.component';
import { PartyInventory } from '../party-inventory/party-inventory.component';
import { sheetBulk } from '../sheet-bulk';
import { INVENTORY_CONTENT_KINDS, sheetInventory } from '../sheet-inventory';

/**
 * The sheet's inventory: items grouped worn, held, stowed and dropped with each item's edits and runes beside it, the
 * Bulk carried against the limits Strength sets, the investments against their limit with what each turns on, and the
 * coins. Items are added from the shop, in the Downtime section. The item kinds for the list, its edits and the Bulk load here, with the character's own kinds
 * for the Strength the Bulk limits read (the sheet page's query, so they load once); the sheet page loads the item
 * kinds for the engine too once the character carries anything.
 */
@Component({
  selector: 'pio-inventory-section',
  imports: [
    AsyncData,
    AsyncPending,
    AsyncRegion,
    BulkView,
    CoinsSection,
    CustomItems,
    Heading,
    InventoryView,
    InvestmentsView,
    ItemEdits,
    ItemOffer,
    ItemRuneEdits,
    Alert,
    PartyInventory,
    Stack,
    TranslocoPipe,
  ],
  templateUrl: './inventory-section.component.html',
  providers: [{ provide: ENTRY_PREVIEWS, useFactory: (): EntryPreviews => inject(InventorySection).previews }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventorySection {
  /** The invested items and what each turns on, worked out with the sheet's statistics; undefined while they load. */
  public readonly investments = input<ReadonlyArray<Investment> | undefined>();
  /** The query the investments' registry comes from, so a failure shows in place of the panel. */
  public readonly engine = input.required<AsyncQuery<ContentRegistry>>();
  /** Whether a battle form has the worn and held gear melded into it, which its rows say. */
  public readonly melded = input(false);
  /** The size an effect resizes the worn and held gear to, which its rows say; undefined when none does. */
  public readonly resizedTo = input<Size | undefined>();

  readonly #store = inject(CharacterStore);
  readonly #limits = inject(CharacterRuleLimitStore);

  public constructor() {
    this.#limits.wantApprovals();
  }
  protected readonly investedMax: Signal<InvestedCount> = computed(() => this.#limits.limits().investedMax);

  protected readonly items = injectContentRegistry(INVENTORY_CONTENT_KINDS);
  /** What an item row previews on hover, read from the loaded items. */
  public readonly previews: EntryPreviews = sheetSectionPreviews(() => this.items.data());
  /** The character's own kinds, for the Strength the Bulk limits read; the Bulk region follows this query. */
  protected readonly attributes = injectContentRegistry(CHARACTER_CONTENT_KINDS);
  readonly #strength = computed((): AttributeModifier | undefined => {
    const registry = this.attributes.data();
    const character = this.#store.selected();

    return registry === undefined || character === undefined
      ? undefined
      : attributeModifiers(character.document, sheetSlotContent(registry).boosts).get(Attribute.Strength);
  });
  /** Whether Automatic Bonus Progression is on, which is why the runes' bonuses read as nothing. */
  protected readonly bonusProgression: Signal<boolean> = computed(() => {
    const registry = this.items.data();

    return registry !== undefined && sheetHasAutomaticBonusProgression(registry);
  });
  protected readonly content: Signal<ItemContent | undefined> = computed(() => {
    const registry = this.items.data();

    return registry === undefined ? undefined : itemContent(registry);
  });
  /** The items, and the runes to etch onto them. */
  protected readonly runed: Signal<RunedContent | undefined> = computed(() => {
    const registry = this.items.data();
    const items = this.content();

    if (registry === undefined || items === undefined) {
      return undefined;
    }

    return {
      items,
      runes: runeContent(registry),
      rules: sheetEquippedRules(registry, items, () => this.#store.selected()),
    };
  });
  protected readonly bulk: Signal<CarriedBulk | undefined> = computed(() => {
    const content = this.content();
    const character = this.#store.selected();
    const strength = this.#strength();

    return content === undefined || character === undefined || strength === undefined
      ? undefined
      : sheetBulk(character.document.inventory, content, strength);
  });
  /** Each item by the name its row shows, so every control's label names it. */
  protected readonly names = injectItemNames(this.runed);
  protected readonly groups: Signal<ReadonlyArray<InventoryGroup> | undefined> = computed(() => {
    const runed = this.runed();
    const character = this.#store.selected();

    return runed === undefined || character === undefined
      ? undefined
      : sheetInventory(character.document.inventory, runed, {
          ...this.#limits.rules(),
          melded: this.melded(),
          resizedTo: this.resizedTo(),
        });
  });
}
