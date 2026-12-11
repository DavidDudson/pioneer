import { describe, expect, test } from 'bun:test';

import { MAX_IMPORT_BYTES } from '@pioneer/interop/pioneer';

import { createServer } from './server';

const STATUS_PAYLOAD_TOO_LARGE = 413;

async function post(body: string): Promise<number> {
  const server = createServer()
    .post('/echo', ({ body: received }) => received)
    .listen(0);

  try {
    const { status } = await fetch(`http://127.0.0.1:${server.server?.port}/echo`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    });

    return status;
  } finally {
    await server.stop();
  }
}

describe('createServer', () => {
  test('refuses a body over the limit with a 413', async () => {
    const oversized = JSON.stringify({ pad: 'x'.repeat(MAX_IMPORT_BYTES) });

    expect(await post(oversized)).toBe(STATUS_PAYLOAD_TOO_LARGE);
  });

  test('reads a body under the limit', async () => {
    expect(await post(JSON.stringify({ pad: 'x' }))).toBe(200);
  });
});
