import type { UserId } from '@pioneer/shared/kernel';

import { actingAs } from './fake-authenticator';

/** Who sends a route request and what it carries. */
export interface RouteRequestInit {
  /** The acting user; omit to send as a signed-out visitor. */
  readonly as?: UserId | undefined;
  /** JSON body; omit to send none. */
  readonly body?: unknown;
}

/** Anything with Elysia's `handle`: an app, or just the routes under test. */
export interface RouteHandler {
  readonly handle: (request: Request) => Response | Promise<Response>;
}

/** A response's status with its parsed JSON body. */
export interface RouteJson {
  readonly status: number;
  readonly body: unknown;
}

/** JSON requests against one api, as the three shapes specs read: raw response, status only, status with body. */
export interface RouteClient {
  readonly send: (method: string, path: string, init?: RouteRequestInit) => Promise<Response>;
  readonly status: (method: string, path: string, init?: RouteRequestInit) => Promise<number>;
  readonly json: (method: string, path: string, init?: RouteRequestInit) => Promise<RouteJson>;
}

/** A JSON request to `path`, sent as `as` (see `actingAs`) with `body` serialised when given. */
export function jsonRequest(method: string, path: string, { as, body }: RouteRequestInit = {}): Request {
  const headers = new Headers(as === undefined ? undefined : actingAs(as));
  headers.set('content-type', 'application/json');
  const init: RequestInit = { method, headers };

  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  return new Request(`http://localhost${path}`, init);
}

/** A client that sends JSON requests through `api`. */
export function routeClient(api: RouteHandler): RouteClient {
  const send: RouteClient['send'] = async (method, path, init) => api.handle(jsonRequest(method, path, init));

  return {
    send,
    status: async (method, path, init) => {
      const response = await send(method, path, init);

      return response.status;
    },
    json: async (method, path, init) => {
      const response = await send(method, path, init);

      return { status: response.status, body: await response.json() };
    },
  };
}
