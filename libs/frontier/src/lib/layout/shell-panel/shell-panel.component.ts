import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { cva } from 'class-variance-authority';

import { elevationVariants } from '../../tokens';
import { ShellPanelState } from './shell-panel-state';

/**
 * In the row beside the page from `lg`: stuck under the header and scrolling inside itself, at the end edge (the start
 * edge in right-to-left layouts). Narrower, a bar stuck to the bottom edge of the screen, above the home indicator.
 */
const panelVariants = cva(
  [
    `sticky z-sticky overflow-auto ${elevationVariants.flat}`,
    'bottom-none h-shell-panel-bar border-t p-sm pb-safe-bottom',
    '@lg:top-shell-header @lg:h-rail-height @lg:w-shell-panel @lg:shrink-0 @lg:self-start @lg:border-s @lg:pb-none',
  ].join(' '),
  { variants: { shown: { true: '', false: 'hidden' } } },
);

/**
 * The side panel of an `fr-shell`, an `<aside>` named by `label`. It takes no room while `available` is unset or the
 * user minimised it with the header's toggle (`ShellPanelState`).
 */
@Component({
  selector: 'aside[fr-shell-panel]',
  templateUrl: './shell-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()', '[attr.aria-label]': 'label()' },
})
export class ShellPanel {
  /** Whether the page has a panel to show. */
  public readonly available = input(false);
  /** Names the panel in its landmark, already translated ("Party"). */
  public readonly label = input('');

  readonly #state = inject(ShellPanelState);
  protected readonly classes = computed(() => panelVariants({ shown: this.available() && !this.#state.minimised() }));
}
