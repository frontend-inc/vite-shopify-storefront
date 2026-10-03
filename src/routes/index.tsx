import { createFileRoute } from '@tanstack/react-router';
import Products from '@/components/shopify/products';
import { productsInfiniteQueryOptions } from '@/hooks/use-shopify-products';
import { site } from '@/config/site';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/')({
  // Server-render the first page of products; the grid reads the same query.
  // A failure falls through to the grid's own error state.
  loader: ({ context: { queryClient } }) =>
    queryClient
      .ensureInfiniteQueryData(productsInfiniteQueryOptions({ first: 12 }))
      .then(() => undefined, () => undefined),
  // The home page keeps the bare store name rather than "Shop — Shop".
  head: () => seo({ title: site.storeName, absolute: true, path: '/' }),
  component: () => (
    <Products
      title="Vite + Shopify Storefront"
      subtitle="A Shopify storefront built with Vite, TanStack and the Storefront API."
    />
  ),
});
