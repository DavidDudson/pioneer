import { Directive, inject, TemplateRef } from '@angular/core';

/** Marks the `<ng-template>` that holds a tab panel's content: see `fr-tab-panel`. */
@Directive({ selector: 'ng-template[frTabBody]' })
export class TabBody {
  public readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
