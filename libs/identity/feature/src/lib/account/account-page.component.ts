import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  AsyncButton,
  AsyncData,
  AsyncPending,
  AsyncRegion,
  Button,
  Card,
  CardContent,
  CardFooter,
  ItemActions,
  ItemContent,
  List,
  ListItem,
  Page,
  PageBody,
  PageHeader,
  Skeleton,
  Stack,
  Text,
} from '@pioneer/frontier';
import { SessionStore } from '@pioneer/identity/data-access';

import { SessionList } from '../data/session-list';
import { SessionRow } from './session-row/session-row.component';

/** Skeleton rows shown while the session list loads. */
const PLACEHOLDERS = ['first', 'second'] as const;

/**
 * The signed-in user's account: every browser signed in to it, each revocable, and signing out
 * everywhere behind a second press. Signed out, it offers sign-in instead.
 */
@Component({
  selector: 'pio-account-page',
  imports: [
    AsyncButton,
    AsyncData,
    AsyncPending,
    AsyncRegion,
    Button,
    Card,
    CardContent,
    CardFooter,
    ItemActions,
    ItemContent,
    List,
    ListItem,
    Page,
    PageBody,
    PageHeader,
    SessionRow,
    Skeleton,
    Stack,
    Text,
    TranslocoPipe,
  ],
  templateUrl: './account-page.component.html',
  providers: [SessionList],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountPage {
  protected readonly session = inject(SessionStore);
  protected readonly sessions = inject(SessionList);
  protected readonly placeholders = PLACEHOLDERS;

  protected readonly signOutEverywhere = async (): Promise<void> => this.sessions.signOutEverywhere();
}
