import type { EnvironmentProviders, Provider } from '@angular/core';
import type { Routes } from '@angular/router';
import { provideCharacterMessages } from '@pioneer/character/feature';
import { CRUMB } from '@pioneer/frontier';
import { rulesMessageLoaders } from '@pioneer/rules/messages';
import { Locale } from '@pioneer/shared/kernel';
import { loadWithMessages, PREFETCH_WHEN_IDLE, provideMessageScope } from '@pioneer/shared/web';

import { campaignCrumb } from './crumbs';
import { CampaignItemReviewStore } from './data/campaign-item-review-store';
import { CampaignKeyItemStore } from './data/campaign-key-item-store';
import { CampaignPartyStashStore } from './data/campaign-party-stash-store';
import { CampaignRuleLimitStore } from './data/campaign-rule-limit-store';
import { CampaignStore } from './data/campaign-store';
import { CampaignTransferStore } from './data/campaign-transfer-store';

/** What every campaign page needs: its server state and its messages. */
function campaignProviders(): Array<Provider | EnvironmentProviders> {
  return [
    CampaignStore,
    CampaignItemReviewStore,
    CampaignKeyItemStore,
    CampaignPartyStashStore,
    CampaignRuleLimitStore,
    CampaignTransferStore,
    provideCharacterMessages(),
    provideMessageScope('campaign', {
      [Locale.English]: async () => import('../i18n/en.json'),
      [Locale.German]: async () => import('../i18n/de.json'),
      [Locale.French]: async () => import('../i18n/fr.json'),
    }),
    provideMessageScope('rules', rulesMessageLoaders),
  ];
}

/** Lazy routes for the campaign bounded context. */
export const campaignRoutes: Routes = [
  {
    path: '',
    data: { [CRUMB]: 'campaign.list.title' },
    providers: campaignProviders(),
    children: [
      {
        path: '',
        loadComponent: loadWithMessages(async () => {
          const { CampaignListPage } = await import('./list/campaign-list-page/campaign-list-page.component');

          return CampaignListPage;
        }),
      },
      {
        path: ':id',
        data: { [CRUMB]: campaignCrumb },
        children: [
          {
            path: '',
            // Opening a campaign is the likely next step from the list.
            data: PREFETCH_WHEN_IDLE,
            loadComponent: loadWithMessages(async () => {
              const { CampaignHomePage } = await import('./home/campaign-home-page/campaign-home-page.component');

              return CampaignHomePage;
            }),
          },
          {
            path: 'inventory',
            data: { [CRUMB]: 'campaign.inventory.title' },
            loadComponent: loadWithMessages(async () => {
              const { CampaignInventoryPage } =
                await import('./home/campaign-inventory-page/campaign-inventory-page.component');

              return CampaignInventoryPage;
            }),
          },
        ],
      },
    ],
  },
];

/**
 * The invite link's page, `/campaigns/join#<token>`. Mounted outside the sign-in guard: the page
 * takes the token out of the URL before anything can send a signed-out visitor to sign in, so the
 * token never reaches a server in a URL.
 */
export const campaignJoinRoutes: Routes = [
  {
    path: '',
    providers: campaignProviders(),
    loadComponent: loadWithMessages(async () => {
      const { CampaignJoinPage } = await import('./join/campaign-join-page/campaign-join-page.component');

      return CampaignJoinPage;
    }),
  },
];
