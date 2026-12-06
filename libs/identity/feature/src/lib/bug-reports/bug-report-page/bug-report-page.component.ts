import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, ErrorHandler, inject, input, signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  Alert,
  AsyncData,
  AsyncPending,
  AsyncRegion,
  Button,
  Card,
  CardContent,
  DateDisplay,
  injectTranslate,
  Page,
  PageBody,
  PageHeader,
  Segmented,
  Skeleton,
  Stack,
  Surface,
  Text,
} from '@pioneer/frontier';
import type { SelectOption } from '@pioneer/frontier';
import { BugReportId, BugReportStatus } from '@pioneer/identity/domain';
import type { BugReportDetail } from '@pioneer/identity/domain';

import { BugReportDesk } from '../../data/bug-report-desk';
import { saveSnapshot } from '../save-snapshot';

/** The word for each status in the segmented control, spelled out so the key check sees them. */
const STATUS_MESSAGES = {
  [BugReportStatus.Open]: 'identity.bugReports.status.open',
  [BugReportStatus.Confirmed]: 'identity.bugReports.status.confirmed',
  [BugReportStatus.Fixed]: 'identity.bugReports.status.fixed',
  [BugReportStatus.Declined]: 'identity.bugReports.status.declined',
} as const satisfies Record<BugReportStatus, string>;

/**
 * One bug report for a maintainer: what the reporter wrote, where it came from, and where it stands, which a
 * maintainer sets. When the reporter shared their character, its frozen copy can be saved as a Pioneer character file
 * and opened with the character import, as a copy of the maintainer's own: the sheet has no read-only mode.
 */
@Component({
  selector: 'pio-bug-report-page',
  imports: [
    Alert,
    AsyncData,
    AsyncPending,
    AsyncRegion,
    Button,
    Card,
    CardContent,
    DateDisplay,
    Page,
    PageBody,
    PageHeader,
    Segmented,
    Skeleton,
    Stack,
    Surface,
    Text,
    TranslocoPipe,
  ],
  templateUrl: './bug-report-page.component.html',
  providers: [BugReportDesk],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BugReportPage {
  readonly #desk = inject(BugReportDesk);
  readonly #document = inject(DOCUMENT);

  /** The report's id, from the route. */
  public readonly id = input.required({ transform: (id: string): BugReportId => BugReportId.parse(id) });

  protected readonly report = this.#desk.detail(() => this.id());

  readonly #i18n = inject(TranslocoService);
  readonly #errors = inject(ErrorHandler);
  readonly #messages = injectTranslate();

  /** The report whose last status change failed, so the alert never shows under another report. */
  readonly #failedId = signal<BugReportId | undefined>(undefined);
  protected readonly statusFailed = computed(() => this.#failedId() === this.id());
  /** True while a status change is saving: the control is locked so two writes cannot cross. */
  protected readonly statusSaving = signal(false);

  protected readonly statusOptions = computed((): ReadonlyArray<SelectOption<BugReportStatus>> => {
    this.#messages();

    return Object.values(BugReportStatus).map((status) => ({
      value: status,
      label: this.#i18n.translate(STATUS_MESSAGES[status]),
    }));
  });

  protected readonly setStatus = async (status: BugReportStatus | undefined): Promise<void> => {
    if (status === undefined) {
      return;
    }

    const id = this.id();
    this.#failedId.set(undefined);
    this.statusSaving.set(true);

    try {
      await this.#desk.setStatus(id, status);
    } catch (error) {
      this.#errors.handleError(error);
      this.#failedId.set(id);
    } finally {
      this.statusSaving.set(false);
    }
  };

  protected readonly save = (report: BugReportDetail): void => {
    if (report.snapshot !== undefined) {
      saveSnapshot(this.#document, report.id, report.snapshot);
    }
  };
}
