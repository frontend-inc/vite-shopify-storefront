// Storefront API client: plain `fetch` against the GraphQL endpoint, no SDK.
// https://shopify.dev/docs/api/storefront
//
// Call sites use `storefront.graphql<TData>(QUERY, { variables })` and pass the
// result through `unwrapStorefrontResult`, which applies this app's error
// policy: fail loudly. `graphql()` itself returns `{ data, errors }` like the
// API does, because a 200 can carry partial data alongside GraphQL errors.
import {
  SHOPIFY_API_VERSION,
  SHOPIFY_PUBLIC_ACCESS_TOKEN,
  SHOPIFY_STORE_DOMAIN,
} from '@/services/shopify/config';

export interface StorefrontGraphQLError {
  message: string;
  path?: ReadonlyArray<string | number>;
  extensions?: Record<string, unknown>;
}

export interface StorefrontResult<TData> {
  data: TData | null;
  errors?: StorefrontGraphQLError[];
}

/** Transport failures: non-2xx responses and bodies that aren't GraphQL JSON. */
export class StorefrontApiError extends Error {
  constructor(
    message: string,
    readonly status?: number
  ) {
    super(message);
    this.name = 'StorefrontApiError';
  }
}

// Buyer context for `@inContext(country: $country, language: $language)`.
// The client is module-scoped and serves both the Hono API and the browser, so
// it carries no per-request state; queries that declare these variables get
// them filled in unless the caller passes its own.
const DEFAULT_CONTEXT = { country: 'US', language: 'EN' } as const;

const STORE_URL = /^https?:\/\//.test(SHOPIFY_STORE_DOMAIN)
  ? SHOPIFY_STORE_DOMAIN.replace(/\/+$/, '')
  : `https://${SHOPIFY_STORE_DOMAIN}`;

export const STOREFRONT_API_URL = `${STORE_URL}/api/${SHOPIFY_API_VERSION}/graphql.json`;

function withContextVariables(
  query: string,
  variables: Record<string, unknown> = {}
): Record<string, unknown> {
  const merged = { ...variables };
  for (const [name, value] of Object.entries(DEFAULT_CONTEXT)) {
    if (merged[name] === undefined && query.includes(`$${name}`)) {
      merged[name] = value;
    }
  }
  return merged;
}

async function graphql<TData>(
  query: string,
  options: { variables?: Record<string, unknown> } = {}
): Promise<StorefrontResult<TData>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  // Public token only; mock.shop needs none. Never send a private token here.
  if (SHOPIFY_PUBLIC_ACCESS_TOKEN) {
    headers['X-Shopify-Storefront-Access-Token'] = SHOPIFY_PUBLIC_ACCESS_TOKEN;
  }

  const response = await fetch(STOREFRONT_API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      query,
      variables: withContextVariables(query, options.variables),
    }),
    // Carts and customer reads must never be served stale; catalogue caching
    // happens in TanStack Query instead (see the `staleTime`s).
    cache: 'no-store',
  });

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new StorefrontApiError(
      `Storefront API returned a non-JSON response (${response.status}).`,
      response.status
    );
  }

  // The API answers GraphQL-level problems with 200 + `errors`; anything else
  // that lacks a GraphQL body is a transport failure.
  const result = body as Partial<StorefrontResult<TData>> | null;
  if (!result || (!('data' in result) && !('errors' in result))) {
    throw new StorefrontApiError(
      `Storefront API request failed (${response.status}).`,
      response.status
    );
  }
  if (!response.ok && !result.errors?.length) {
    throw new StorefrontApiError(
      `Storefront API request failed (${response.status}).`,
      response.status
    );
  }

  return { data: result.data ?? null, errors: result.errors };
}

/** The one Storefront client. */
export const storefront = { graphql };

/**
 * Returns the data from a `graphql()` result, throwing if Shopify reported any
 * GraphQL errors. Transport failures have already thrown `StorefrontApiError`.
 *
 * `operation` names the query in the log and the thrown message, so a failure
 * points at the call site rather than just at "Shopify".
 */
export function unwrapStorefrontResult<TData>(
  result: StorefrontResult<TData>,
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
