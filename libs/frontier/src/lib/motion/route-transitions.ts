import { DOCUMENT, inject, Injectable, makeEnvironmentProviders, provideEnvironmentInitializer } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';
import { PRIMARY_OUTLET } from '@angular/router';
import type { ActivatedRouteSnapshot, ViewTransitionInfo, ViewTransitionsFeatureOptions } from '@angular/router';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** The path of the primary outlet, which is the page: query, fragment and auxiliary outlets (the detail drawer) are not. */
function primaryPath(root: ActivatedRouteSnapshot): string {
  const segments: Array<string> = [];
  let route: ActivatedRouteSnapshot | undefined = root;

  while (route !== undefined) {
    segments.push(...route.url.map((segment) => segment.path));
    route = route.children.find((child) => child.outlet === PRIMARY_OUTLET);
  }

  return segments.join('/');
}

/**
 * Remembers whether the browser already animated the last back or forward gesture (the iOS swipe back). Animating it
 * again would play the page change twice.
 */
@Injectable({ providedIn: 'root' })
export class BrowserHistoryTransition {
  readonly #window = inject(DOCUMENT).defaultView;
  #animated = false;

  /** Whether the browser animated the `popstate` behind this navigation. Reading it clears it, so it covers one navigation. */
  public consumeAnimated(): boolean {
    const animated = this.#animated;

    this.#animated = false;

    return animated;
  }

  /** Start tracking `popstate`; it has to be listening before the navigation it reports. */
  public listen(): void {
    this.#window?.addEventListener('popstate', (event) => {
      // Read off the event: browsers without the flag leave it undefined.
      this.#animated = 'hasUAVisualTransition' in event && event.hasUAVisualTransition;
    });
  }
}

/** Why a route change plays no transition; `undefined` when it plays one. */
function skipReason(
  { from, to }: Pick<ViewTransitionInfo, 'from' | 'to'>,
  reducedMotion: boolean,
  browserAnimated: boolean,
): 'reduced-motion' | 'same-page' | 'browser-animated' | undefined {
  if (reducedMotion) {
    return 'reduced-motion';
  }

  if (primaryPath(from.root) === primaryPath(to.root)) {
    return 'same-page';
  }

  return browserAnimated ? 'browser-animated' : undefined;
}

/**
 * Route changes cross-fade the page body (ADR-0091). Pass to `withViewTransitions`. The first load plays nothing, and a
 * change that leaves the page where it is (a filter in the query, the detail drawer) or that the browser animated
 * itself, or that the viewer asked to see without motion, is skipped.
 */
export const frontierRouteTransitions: ViewTransitionsFeatureOptions = {
  skipInitialTransition: true,
  onViewTransitionCreated: ({ transition, from, to }: ViewTransitionInfo): void => {
    const reducedMotion = inject(DOCUMENT).defaultView?.matchMedia(REDUCED_MOTION_QUERY).matches === true;
    const reason = skipReason({ from, to }, reducedMotion, inject(BrowserHistoryTransition).consumeAnimated());

    if (reason !== undefined) {
      transition.skipTransition();
    }
  },
};

/** Starts watching browser history gestures. Provide it next to `withViewTransitions(frontierRouteTransitions)`. */
export function provideRouteTransitions(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideEnvironmentInitializer((): void => {
      inject(BrowserHistoryTransition).listen();
    }),
  ]);
}
