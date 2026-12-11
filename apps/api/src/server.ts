import { MAX_IMPORT_BYTES } from '@pioneer/interop/pioneer';
import { Elysia } from 'elysia';

/** The server both entry points mount the app on: a request body over `MAX_IMPORT_BYTES` is a 413, read no further. */
export function createServer(): Elysia {
  return new Elysia({ serve: { maxRequestBodySize: MAX_IMPORT_BYTES } });
}
