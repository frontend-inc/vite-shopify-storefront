import { createFileRoute } from '@tanstack/react-router';
import Collections from '@/components/shopify/collections';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/shop/collections')({
  head: () =>
    seo({
      title: 'Collections',
      description: 'Browse every collection in the store.',
      // Same listing as /collections; point crawlers at the canonical route.
      path: '/collections',
    }),
  component: () => <Collections title="Our Collections" />,
});
