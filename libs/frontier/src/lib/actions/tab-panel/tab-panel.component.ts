import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, contentChild, inject, input, linkedSignal } from '@angular/core';
import type { Signal } from '@angular/core';

import { TABS_CONTEXT } from '../tabs/tabs-context';
import { TabBody } from './tab-body.directive';

/**
 * The `role="tabpanel"` of the `fr-tab` with the same `value`; shown while that tab is chosen.
 *
 * Put the content in an `<ng-template frTabBody>` and it is built only once the tab is first chosen, then kept.
 * Projected content is always built, so use the template for any panel that loads or computes.
 *
 * ```html
 * <fr-tab-panel value="spells"><ng-template frTabBody>…</ng-template></fr-tab-panel>
 * ```
 */
@Component({
  selector: 'fr-tab-panel',
  imports: [NgTemplateOutlet],
  templateUrl: './tab-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'tabpanel',
    tabindex: '0',
    '[id]': 'id()',
    '[attr.aria-labelledby]': 'labelledBy()',
    '[attr.hidden]': "selected() ? null : ''",
    '[class.block]': 'selected()',
    '[class.hidden]': '!selected()',
  },
})
export class TabPanel {
  /** The `value` of the tab this panel belongs to. */
  public readonly value = input.required<string>();

  readonly #tabs = inject(TABS_CONTEXT);

  protected readonly id = computed(() => this.#tabs.panelId(this.value()));
  protected readonly labelledBy = computed(() => this.#tabs.tabId(this.value()));
  protected readonly selected = computed(() => this.#tabs.value() === this.value());
  protected readonly body = contentChild(TabBody);
  /** Whether the tab has been chosen: the body is built from then on. */
  protected readonly opened: Signal<boolean> = linkedSignal<boolean, boolean>({
    source: this.selected,
    computation: (selected, previous) => previous?.value === true || selected,
  });
}
