// Storefront API client, built on `@shopify/hydrogen`.
//
// Call sites use the package's own API — `storefront.graphql(DOCUMENT, {
// variables })`, with result and variable types inferred from the `gql()`
// document — and pass the result through `unwrapStorefrontResult`, which
// applies this app's error policy: fail loudly. Hydrogen deliberately does not
// do that itself, because a 200 carrying partial data and GraphQL errors is a
// valid response that some callers want to render.
import {
  createShopifyRequestContext,
  createStorefrontClient,
  type GraphQLFormattedError,
} from '@shopify/hydrogen';
import {
  SHOPIFY_API_VERSION,
  SHOPIFY_PUBLIC_ACCESS_TOKEN,
  SHOPIFY_STORE_DOMAIN,
} from '@/services/shopify/config';

// No incoming request and no buyer context: this client is module-scoped and
// serves the Hono API, route loaders and the browser, so it must not close over
// per-request state. `$country`/`$language` are injected from this i18n.
const requestContext = createShopifyRequestContext({
  request: { headers: new Headers() },
  i18n: { country: 'US', language: 'EN' },
});

/**
 * The client tags every request with `X-Hydrogen-Version`, which real stores'
 * Storefront API CORS policy has rejected in the browser (the preflight fails
 * and Hydrogen reports a generic "SFAPI request failed"). `mock.shop` allows
 * any header, so it never shows up there.
 *
 * Stripped in the browser only: server-side requests are not subject to CORS,
 * so they keep sending the header.
 */
const CORS_BLOCKED_HEADERS = ['X-Hydrogen-Version'];

const browserSafeFetch = ((url, init) => {
  const headers = new Headers(init?.headers);

  if (typeof document !== 'undefined') {
    for (const header of CORS_BLOCKED_HEADERS) headers.delete(header);
  }

  // Carts and customer reads must never be served stale; catalogue caching
  // happens in TanStack Query instead (see the `staleTime`s).
  return globalThis.fetch(url, { ...init, cache: 'no-store', headers });
}) as typeof globalThis.fetch;

export const storefront = createStorefrontClient({
  type: 'public',
  requestContext,
  config: {
    storeDomain: SHOPIFY_STORE_DOMAIN,
    apiVersion: SHOPIFY_API_VERSION,
    publicStorefrontToken: SHOPIFY_PUBLIC_ACCESS_TOKEN,
    fetch: browserSafeFetch,
  },
});

/**
 * Returns the data from a `graphql()` result, throwing if Shopify reported any
 * GraphQL errors. Transport failures — non-200, timeouts, unparseable bodies —
 * have already thrown as `StorefrontApiError` by this point.
 *
 * `operation` names the query in the log and the thrown message, so a failure
 * points at the call site rather than just at "Shopify".
 */
export function unwrapStorefrontResult<TData>(
  result: { data: TData | null; errors?: GraphQLFormattedError[] },
  operation: string
): TData {
  if (result.errors?.length) {
    console.error(`Shopify GraphQL errors (${operation}):`, result.errors);
    throw new Error(
      `Shopify GraphQL errors (${operation}): ${JSON.stringify(result.errors)}`
    );
  }

  if (result.data == null) {
    throw new Error(`Shopify returned no data for ${operation}.`);
  }

  return result.data;
}
