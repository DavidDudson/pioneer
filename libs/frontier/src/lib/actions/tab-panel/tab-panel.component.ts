import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { TABS_CONTEXT } from '../tabs/tabs-context';

/**
 * The panel of one `fr-tab` in panel mode: a `role="tabpanel"` labelled by its tab, shown while that tab is chosen
 * and hidden otherwise. It is a Tab stop of its own so a keyboard user can reach content that has nothing focusable.
 * Put its content behind an `@if` on the chosen value so the hidden ones render nothing.
 */
@Component({
  selector: 'fr-tab-panel',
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
}
