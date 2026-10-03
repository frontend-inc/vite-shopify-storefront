import {
  infiniteQueryOptions,
  queryOptions,
  useQuery,
} from '@tanstack/react-query';
import {
  getProduct,
  getProductsPage,
  getProductRecommendations,
} from '@/services/shopify/catalog';

// Pure fetchers live in services/shopify/catalog so server code can use them
// too; re-exported here so components have one place to import from.
export {
  getProducts,
  getProductsPage,
  getProduct,
  getProductRecommendations,
} from '@/services/shopify/catalog';
export type {
  Product,
  ProductOption,
  ProductOptionValue,
  ProductsPage,
} from '@/services/shopify/catalog';

type ProductsSortKey = 'BEST_SELLING' | 'CREATED_AT' | 'PRICE' | 'TITLE';

export const productQueryOptions = (handle: string) =>
  queryOptions({
    queryKey: ['product', handle],
    queryFn: () => getProduct(handle),
  });

export const productRecommendationsQueryOptions = (productId: string) =>
  queryOptions({
    queryKey: ['product-recommendations', productId],
    queryFn: () => getProductRecommendations(productId),
  });

// Paging is cursor-based: each page's `endCursor` becomes the next `after`.
export const productsInfiniteQueryOptions = ({
  first = 12,
  sortKey = 'CREATED_AT',
  reverse = true,
}: {
  first?: number;
  sortKey?: ProductsSortKey;
  reverse?: boolean;
} = {}) =>
  infiniteQueryOptions({
    queryKey: ['products', { first, sortKey, reverse }],
    queryFn: ({ pageParam }) =>
      getProductsPage({ first, after: pageParam, sortKey, reverse }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => (page.hasNextPage ? page.endCursor : undefined),
  });

const errorMessage = (error: Error | null, fallback: string) =>
  error ? error.message || fallback : null;

// Fetch a single product
export function useProduct(handle: string | null) {
  const { data, isPending, error, refetch } = useQuery({
    ...productQueryOptions(handle ?? ''),
    enabled: Boolean(handle),
  });

  return {
    product: data ?? null,
    loading: Boolean(handle) && isPending,
    error:
      errorMessage(error, 'Failed to load product') ??
      (data === null ? 'Product not found' : null),
    refetch,
  };
}

// Fetch product recommendations
export function useProductRecommendations(productId: string | null) {
  const { data, isPending, error, refetch } = useQuery({
    ...productRecommendationsQueryOptions(productId ?? ''),
    enabled: Boolean(productId),
  });

  return {
    recommendations: data ?? [],
    loading: Boolean(productId) && isPending,
    error: errorMessage(error, 'Failed to load recommendations'),
    refetch,
  };
}
