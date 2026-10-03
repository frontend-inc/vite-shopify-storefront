import { queryOptions } from '@tanstack/react-query';
import { storefront, unwrapStorefrontResult } from '@/services/shopify/client';
import { GET_SHOP_POLICIES_QUERY } from '@/graphql/policies';

export interface ShopPolicy {
  id: string;
  title: string;
  handle: string;
  body: string;
  url: string;
}

// Handles Shopify uses for each policy — also the routes under /policies/$handle.
export const POLICY_HANDLES = [
  'terms-of-service',
  'privacy-policy',
  'refund-policy',
  'shipping-policy',
  'subscription-policy',
] as const;

export async function getShopPolicies(): Promise<ShopPolicy[]> {
  try {
    const data = unwrapStorefrontResult(
      await storefront.graphql<{
        shop: Record<string, ShopPolicy | null> | null;
      }>(GET_SHOP_POLICIES_QUERY),
      'GetShopPolicies'
    );

    return Object.values(data.shop ?? {}).filter(
      (policy): policy is ShopPolicy => Boolean(policy?.handle)
    );
  } catch (err) {
    // A storefront without policies configured shouldn't break the page.
    console.error('Failed to load shop policies:', err);
    return [];
  }
}

// Policies change rarely, so they stay fresh for an hour rather than the
// app-wide default.
export const shopPoliciesQueryOptions = () =>
  queryOptions({
    queryKey: ['shop-policies'],
    queryFn: getShopPolicies,
    staleTime: 60 * 60 * 1000,
  });
