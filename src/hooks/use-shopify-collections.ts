import { useState } from 'react';
import {
  infiniteQueryOptions,
  queryOptions,
  useQuery,
} from '@tanstack/react-query';
import {
  getCollections,
  getCollectionProductsPage,
  type CollectionSortKey,
} from '@/services/shopify/catalog';

export {
  getCollections,
  getCollectionProducts,
  getCollectionProductsPage,
} from '@/services/shopify/catalog';
export type {
  Collection,
  CollectionWithProducts,
  CollectionSortKey,
  CollectionProductsPage,
  ProductFilterFacet,
} from '@/services/shopify/catalog';

export const collectionsQueryOptions = (first = 50) =>
  queryOptions({
    queryKey: ['collections', first],
    queryFn: () => getCollections(first),
  });

export const collectionProductsInfiniteQueryOptions = (
  handle: string,
  {
    first = 24,
    sortKey = 'COLLECTION_DEFAULT',
    reverse = false,
    filterInputs = [],
  }: {
    first?: number;
    sortKey?: CollectionSortKey;
    reverse?: boolean;
    filterInputs?: string[];
  } = {}
) =>
  infiniteQueryOptions({
    queryKey: [
      'collection-products',
      handle,
      { first, sortKey, reverse, filterInputs },
    ],
    queryFn: ({ pageParam }) =>
      getCollectionProductsPage(handle, {
        first,
        after: pageParam,
        sortKey,
        reverse,
        filterInputs,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => (page.hasNextPage ? page.endCursor : undefined),
  });

// Hook for fetching all collections
export function useCollections(first = 50) {
  const { data, isPending, error, refetch } = useQuery(
    collectionsQueryOptions(first)
  );

  return {
    collections: data ?? [],
    loading: isPending,
    error: error ? error.message || 'Failed to load collections' : null,
    refetch,
  };
}

// Deferred variant of useCollections: nothing is requested until `load` runs,
// so a menu can hold off until it's actually opened. Re-opening reuses the
// cached result; after a failure, `load` retries.
export function useCollectionsOnDemand(first = 50) {
  const [enabled, setEnabled] = useState(false);
  const { data, isFetching, error, refetch } = useQuery({
    ...collectionsQueryOptions(first),
    enabled,
  });

  const load = () => {
    if (!enabled) setEnabled(true);
    else if (error) refetch();
  };

  return {
    collections: data ?? [],
    loading: isFetching && !data,
    error: error ? error.message || 'Failed to load collections' : null,
    load,
  };
}
