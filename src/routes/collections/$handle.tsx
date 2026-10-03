import { createFileRoute } from '@tanstack/react-router';
import { CollectionPage } from '@/components/shopify/collection-detail';
import { collectionProductsInfiniteQueryOptions } from '@/hooks/use-shopify-collections';
import { truncate } from '@/lib/utils';
import { seo } from '@/lib/seo';

// Must match the component's first-page options so the loader's fetch is the
// one the page renders from.
const FIRST_PAGE = { first: 24 } as const;

export const Route = createFileRoute('/collections/$handle')({
  // Split the page and its pending state into one chunk; they share a body.
  codeSplitGroupings: [['component', 'pendingComponent']],
  loader: async ({ params: { handle }, context: { queryClient } }) => {
    // A failed lookup renders the component's own error state, not a 500.
    const data = await queryClient
      .ensureInfiniteQueryData(
        collectionProductsInfiniteQueryOptions(handle, FIRST_PAGE)
      )
      .catch(() => null);

    return { collection: data?.pages[0]?.collection ?? null };
  },
  head: ({ loaderData }) => {
    const collection = loaderData?.collection;
    if (!collection) return seo({ title: 'Collection' });

    return seo({
      title: collection.title,
      description: collection.description
        ? truncate(collection.description, 160)
        : `Shop the ${collection.title} collection.`,
      path: `/collections/${collection.handle}`,
      image: collection.image
        ? {
            url: collection.image.url,
            alt: collection.image.altText ?? collection.title,
          }
        : null,
    });
  },
  // The page has its own skeleton, driven by the same in-flight query.
  pendingComponent: CollectionPage,
  component: CollectionPage,
});
