import { describe, expect, test } from 'bun:test';

import { newId } from '@pioneer/shared/kernel';
import type { UserId } from '@pioneer/shared/kernel';
import { routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';

import { amiri, campaign, ezren, offered, table } from './testing/transfer-route-fixtures';

/** The routes over a campaign with an offer Ezren made. */
interface SetUp {
  readonly web: RouteClient;
  /** Makes another offer from Ezren; its id. */
  readonly offer: () => Promise<string>;
  /** The campaign's transfers path. */
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const handler = table();
  const id = await campaign(handler);

  return { web: routeClient(handler), offer: async () => offered(handler, id), path: `/campaigns/${id}/transfers` };
}

/** An answer: who gives it, whether the offer exists, and the status it earns. */
interface Answering {
  readonly name: string;
  readonly status: number;
  readonly known: boolean;
  readonly as: UserId | undefined;
}

describe('withdrawing an offer', () => {
  test("the giver's owner withdraws an offer, and withdrawing again answers the same", async () => {
    const { web, offer, path } = await setUp();
    const transfer = await offer();
    const withdraw = `${path}/${transfer}/withdraw`;

    const withdrawn = await web.json('POST', withdraw, { as: ezren });
    const again = await web.json('POST', withdraw, { as: ezren });

    expect([withdrawn, again]).toStrictEqual([
      { status: 200, body: { id: transfer, status: 'withdrawn' } },
      { status: 200, body: { id: transfer, status: 'withdrawn' } },
    ]);
  });

  test('withdrawing after accept is a 409, and a withdrawn offer cannot be accepted', async () => {
    const { web, offer, path } = await setUp();
    const accepted = await offer();
    await web.status('POST', `${path}/${accepted}/accept`, { as: ezren });
    const withdrawn = await offer();
    await web.status('POST', `${path}/${withdrawn}/withdraw`, { as: ezren });

    const late = await web.status('POST', `${path}/${accepted}/withdraw`, { as: ezren });
    const refused = await web.status('POST', `${path}/${withdrawn}/accept`, { as: ezren });

    expect([late, refused]).toStrictEqual([409, 409]);
  });

  test.each<Answering>([
    { name: 'a signed-out request', status: 401, known: true, as: undefined },
    { name: 'a user outside the campaign', status: 404, known: true, as: amiri },
    { name: 'an unknown offer', status: 404, known: false, as: ezren },
  ])('$name is a $status', async ({ status, known, as }) => {
    const { web, offer, path } = await setUp();
    const transfer = known ? await offer() : newId();

    expect(await web.status('POST', `${path}/${transfer}/withdraw`, { as })).toBe(status);
  });
});
