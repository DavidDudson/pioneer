import { Directive, inject, TemplateRef } from '@angular/core';

/**
 * Marks the `<ng-template>` that holds a tab panel's content. The panel instantiates it the first time its tab is
 * chosen and keeps it after, so a tab set builds (and loads, and computes) nothing until the user opens a tab, and
 * keeps its state once they have.
 */
@Directive({ selector: 'ng-template[frTabBody]' })
export class TabBody {
  public readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
