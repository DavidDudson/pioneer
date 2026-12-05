import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { FlexRender } from '@tanstack/angular-table';
import type { RowData } from '@tanstack/angular-table';
import { cva } from 'class-variance-authority';

import { Disclosure } from '../../../layout/disclosure/disclosure.component';
import { Surface } from '../../../layout/surface/surface.component';
import { DescriptionItem } from '../../../list/description-item/description-item.component';
import { DescriptionList } from '../../../list/description-list/description-list.component';
import { injectTranslate } from '../../../locale/inject-translate';
import { Text } from '../../../text/text/text.component';
import { HEADER_KEY } from '../table-features';
import { cardTitleClasses } from './table-card';
import type { RowCard, TableCell } from './table-card';

/** The terms and the disclosure sit inside the card's padding, and take none when the card has no terms. */
const bodyVariants = cva('', { variants: { filled: { true: 'block px-sm pb-sm', false: 'hidden' } } });

/**
 * One row as a card: the first visible cell is the title, the next few are terms (the column's header and the cell
 * the grid would show) and the rest sit in a disclosure.
 */
@Component({
  selector: 'fr-table-card',
  imports: [DescriptionItem, DescriptionList, Disclosure, FlexRender, Surface, Text, TranslocoPipe],
  templateUrl: './table-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class TableCardRow<TData extends RowData> {
  public readonly card = input.required<RowCard<TData>>();

  protected readonly titleClasses = cardTitleClasses;
  protected readonly bodyClasses = computed(() => bodyVariants({ filled: this.card().terms.length > 0 }));

  readonly #translate = injectTranslate();

  /** A term is the column's header: a string header is a message key and is translated, a header of any other kind falls back to the column id. */
  protected termOf(cell: TableCell<TData>): string {
    const parsed = HEADER_KEY.safeParse(cell.column.columnDef.header);

    return parsed.success ? this.#translate()(parsed.data) : cell.column.id;
  }
}
