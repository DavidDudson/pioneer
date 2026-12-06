import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { form, FormField, validateStandardSchema } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import type { Campaign } from '@pioneer/campaign/domain';
import {
  AsyncButton,
  AsyncData,
  AsyncForm,
  AsyncPending,
  AsyncRegion,
  Button,
  Card,
  CardContent,
  CardFooter,
  EmptyState,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
  Field,
  FieldError,
  FieldHint,
  injectTranslate,
  Label,
  Page,
  PageBody,
  PageHeader,
  SearchInput,
  Stack,
  TableToolbar,
  Text,
  TextInput,
  ToolbarFilters,
} from '@pioneer/frontier';
import type { FilterCondition } from '@pioneer/frontier';
import {
  FilterBar,
  injectPropertyContext,
  injectTableView,
  PROPERTY_KINDS,
  Table,
  tableFromProperties,
} from '@pioneer/frontier/data';
import type { PropertyDescriptor } from '@pioneer/frontier/data';
import { PageNumber } from '@pioneer/shared/kernel';
import { Users } from 'lucide';

import {
  campaignFilterCodec,
  campaignFilterFields,
  isNarrowed,
  wireCampaignFilters,
} from '../../data/campaign-filters';
import { CAMPAIGN_PROPERTIES, CampaignPropertyId } from '../../data/campaign-properties';
import { CampaignStore } from '../../data/campaign-store';
import { CreateCampaignForm } from '../../data/create-campaign-form';

interface CreateModel {
  readonly name: string;
}

/** The columns the list shows, in order. */
const LIST_COLUMNS = Object.values(CampaignPropertyId);

const unsorted = (
  property: PropertyDescriptor<Campaign, unknown, CampaignPropertyId>,
): PropertyDescriptor<Campaign, unknown, CampaignPropertyId> => ({ ...property, sortable: false });

/** The properties as the list shows them: the server keeps its own order, so no column sorts in the browser. */
const LIST_PROPERTIES: ReadonlyArray<PropertyDescriptor<Campaign, unknown, CampaignPropertyId>> =
  CAMPAIGN_PROPERTIES.map((property) => unsorted(property));

const campaignKey = (campaign: Campaign): string => campaign.id;

/** How many pages `total` campaigns make; an empty list is still one page. */
const pageCount = (total: number, pageSize: number): number => Math.max(1, Math.ceil(total / pageSize));

/**
 * The user's campaigns as a table of `CAMPAIGN_PROPERTIES`, narrowed by a name search and the filter bar, and a form to
 * start one as its GM. The chips (`f`) and the words (`q`) live in the address (ADR-0068), so a reload or a shared
 * link restores them; the server filters and pages.
 */
@Component({
  selector: 'pio-campaign-list-page',
  imports: [
    AsyncButton,
    AsyncData,
    AsyncForm,
    AsyncPending,
    AsyncRegion,
    Button,
    Card,
    CardContent,
    CardFooter,
    EmptyState,
    EmptyStateDescription,
    EmptyStateHeader,
    EmptyStateMedia,
    EmptyStateTitle,
    Field,
    FieldError,
    FieldHint,
    FormField,
    Label,
    Page,
    PageBody,
    PageHeader,
    SearchInput,
    Stack,
    Table,
    TableToolbar,
    Text,
    TextInput,
    ToolbarFilters,
    TranslocoPipe,
    FilterBar,
  ],
  templateUrl: './campaign-list-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignListPage {
  protected readonly store = inject(CampaignStore);
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #i18n = inject(TranslocoService);

  readonly #translate = injectTranslate();
  readonly #kinds = inject(PROPERTY_KINDS);
  readonly #context = injectPropertyContext();

  protected readonly emptyIcon = Users;

  /** The columns, from the campaign properties; their headers are message keys the table translates. */
  protected readonly columns = computed(() =>
    tableFromProperties(LIST_PROPERTIES, LIST_COLUMNS, { kinds: this.#kinds, context: this.#context }).build(),
  );

  /** The chips (`f`) and the words (`q`), in the address. */
  protected readonly view = injectTableView({
    schema: () => ({ columns: [] }),
    facets: campaignFilterCodec(),
  });

  protected readonly fields = computed(() => campaignFilterFields(this.#translate()));

  /** How many campaigns match, once the server has answered for the filters on screen. */
  protected readonly total = computed(() =>
    this.store.list.isPlaceholderData() ? undefined : this.store.list.data()?.total,
  );

  protected readonly narrowed = computed(() => isNarrowed(this.view.filters(), this.view.search()));

  protected readonly model = signal<CreateModel>({ name: '' });
  protected readonly form = form(this.model, (path) => {
    validateStandardSchema(path, CreateCampaignForm);
  });

  protected readonly create = async (value: CreateModel): Promise<void> => {
    const campaign = await this.store.create(CreateCampaignForm.parse(value));
    await this.#router.navigate([campaign.id], { relativeTo: this.#route });
  };

  protected readonly describeCreateError = (): string => this.#i18n.translate('campaign.list.createFailed');

  protected readonly campaignKey = campaignKey;

  protected readonly pageCount = pageCount;

  public constructor() {
    // Before the first request, so a link's filters are asked for at once rather than after an unfiltered list.
    this.store.filterBy(wireCampaignFilters(this.view.filters(), this.view.search()));
    effect(() => {
      this.store.filterBy(wireCampaignFilters(this.view.filters(), this.view.search()));
    });
  }

  protected async filter(filters: ReadonlyArray<FilterCondition>): Promise<void> {
    await this.view.setFilters(filters);
  }

  protected async search(words: string): Promise<void> {
    await this.view.setSearch(words);
  }

  /** Drops every chip and the words, which restores the whole list. */
  protected async clear(): Promise<void> {
    await this.view.apply({ facets: '', search: '' });
  }

  protected goTo(page: number): void {
    this.store.page.set(PageNumber.parse(page));
  }
}
