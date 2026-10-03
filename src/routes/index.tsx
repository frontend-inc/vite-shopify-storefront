import { createFileRoute } from '@tanstack/react-router';
import Products from '@/components/shopify/products';
import { site } from '@/config/site';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/')({
  // The home page keeps the bare store name rather than "Shop — Shop".
  head: () => seo({ title: site.storeName, absolute: true, path: '/' }),
  component: () => (
    <Products
      title="Shopify Hydrogen Storefront"
      subtitle="A Shopify storefront built with Vite, TanStack and Hydrogen."
    />
  ),
});
