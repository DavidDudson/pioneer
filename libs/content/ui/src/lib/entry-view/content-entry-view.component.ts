import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  Badge,
  BadgeTone,
  EmptyState,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
  HeadingLevel,
  Link,
  Stack,
} from '@pioneer/frontier';
import { EntryPreviewView } from '@pioneer/rules/ui';
import type { EntryPreview } from '@pioneer/rules/ui';
import { PackageSearch } from 'lucide';

import type { StoreLink } from '../browse-source';

const EntryViewMessage = {
  Store: 'contentBrowser.entry.store',
  Untranslated: 'contentBrowser.entry.untranslated',
  MissingTitle: 'contentBrowser.entry.missingTitle',
  MissingDescription: 'contentBrowser.entry.missingDescription',
} as const;

/**
 * An entry of the content browser: its card, or a note that no entry has the link. The entry page and every tier of
 * the browser show an entry through this, so they read the same.
 */
@Component({
  selector: 'pio-content-entry-view',
  imports: [
    Badge,
    EmptyState,
    EmptyStateMedia,
    EmptyStateHeader,
    EmptyStateTitle,
    EmptyStateDescription,
    EntryPreviewView,
    Link,
    Stack,
    TranslocoPipe,
  ],
  templateUrl: './content-entry-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentEntryView {
  /** The entry, or `undefined` for a link no entry has. */
  public readonly card = input.required<EntryPreview | undefined>();
  /** The whole description rather than its opening, for a page that is about the entry. */
  public readonly full = input(false, { transform: booleanAttribute });
  /** Where the entry's books are sold, each a link. */
  public readonly stores = input<ReadonlyArray<StoreLink>>([]);
  public readonly headingLevel = input<HeadingLevel>(HeadingLevel.Three);
  /** The description is the source language's: the viewer's content locale has no translation of it yet. */
  public readonly untranslated = input(false, { transform: booleanAttribute });

  protected readonly Message = EntryViewMessage;
  protected readonly BadgeTone = BadgeTone;
  protected readonly missingIcon = PackageSearch;
}
