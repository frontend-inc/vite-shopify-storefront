import { createFileRoute } from '@tanstack/react-router';
import Collections from '@/components/shopify/collections';
import { collectionsQueryOptions } from '@/hooks/use-shopify-collections';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/collections/')({
  loader: ({ context: { queryClient } }) =>
    queryClient
      .ensureQueryData(collectionsQueryOptions(12))
      .then(() => undefined, () => undefined),
  head: () =>
    seo({
      title: 'Collections',
      description: 'Browse every collection in the store.',
      path: '/collections',
    }),
  component: () => <Collections title="Our Collections" />,
});
