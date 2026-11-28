import { InjectionToken } from '@angular/core';
import type { Signal } from '@angular/core';

/** What `fr-tabs` shares with its `fr-tab`s and `fr-tab-panel`s: the chosen value and the ids that tie a tab to its panel. */
export interface TabsContext {
  /** The value of the chosen tab, in panel mode. */
  readonly value: Signal<string | undefined>;
  /** Chooses the tab with this value. */
  readonly select: (value: string) => void;
  /** The id of the tab with this value. */
  readonly tabId: (value: string) => string;
  /** The id of the panel for the tab with this value. */
  readonly panelId: (value: string) => string;
}

export const TABS_CONTEXT = new InjectionToken<TabsContext>('TABS_CONTEXT');
