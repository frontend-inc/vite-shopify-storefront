import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import {
  searchProducts,
  searchSuggestions,
  type SearchSortKey,
} from '@/services/shopify/catalog';

// Re-exported from the catalogue module so both components and the Hono server
// can search the storefront.
export { searchProducts, searchSuggestions } from '@/services/shopify/catalog';
export type {
  SearchSortKey,
  SearchFilter,
  SearchFilterValue,
  SearchProductsResult,
  SearchSuggestion,
} from '@/services/shopify/catalog';

export const searchInfiniteQueryOptions = ({
  query,
  first = 24,
  sortKey = 'RELEVANCE',
  reverse = false,
  filterInputs = [],
}: {
  query: string;
  first?: number;
  sortKey?: SearchSortKey;
  reverse?: boolean;
  filterInputs?: string[];
}) =>
  infiniteQueryOptions({
    queryKey: ['search', { query, first, sortKey, reverse, filterInputs }],
    queryFn: ({ pageParam }) =>
      searchProducts({
        query,
        first,
        after: pageParam,
        sortKey,
        reverse,
        filterInputs,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => (page.hasNextPage ? page.endCursor : undefined),
  });

export const searchSuggestionsQueryOptions = (query: string, first = 3) =>
  queryOptions({
    queryKey: ['search-suggestions', query, first],
    queryFn: () => searchSuggestions(query, first),
  });
