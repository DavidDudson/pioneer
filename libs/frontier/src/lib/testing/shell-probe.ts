import { Directive, inject } from '@angular/core';

import { HeaderCrumbs } from '../layout/header-crumbs/header-crumbs';
import { ShellWidth } from '../layout/shell-width/shell-width';

/** Stands in for a routed page: it reaches the trail and width the way `fr-page-header` and `fr-page` do. */
@Directive({ selector: '[frShellProbe]' })
export class ShellProbe {
  public readonly crumbs = inject(HeaderCrumbs);
  public readonly widths = inject(ShellWidth);
}
