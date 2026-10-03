// Storefront configuration, read from the environment in one place.
//
// These are all `VITE_*`, so Vite inlines them at build time and they are safe
// to read from the browser bundle as well as the Hono server.
export const SHOPIFY_STORE_DOMAIN = import.meta.env.VITE_SHOPIFY_DOMAIN;

/**
 * Public Storefront API access token. Safe to expose to the browser — that is
 * what "public" means here. Omitted for tokenless storefronts such as
 * `mock.shop`. Never put a *private* token behind a `VITE_` name.
 */
export const SHOPIFY_PUBLIC_ACCESS_TOKEN = import.meta.env
  .VITE_SHOPIFY_PUBLIC_ACCESS_TOKEN;

export const SHOPIFY_API_VERSION =
  import.meta.env.VITE_SHOPIFY_API_VERSION || '2026-07';
