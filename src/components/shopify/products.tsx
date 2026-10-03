import React, { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import ProductCard from './product-card';
import { productsInfiniteQueryOptions } from '@/hooks/use-shopify-products';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';

interface ProductsProps {
  title?: string;
  subtitle?: string;
  limit?: number;
  showLoadMore?: boolean;
}

const Products: React.FC<ProductsProps> = ({
  title = 'Shopify Storefront',
  subtitle = 'A Shopify storefront built with Vite, TanStack and the Storefront API.',
  limit = 12,
  showLoadMore = true,
}) => {
  const {
    data,
    isPending: loading,
    error: queryError,
    refetch,
    fetchNextPage,
    hasNextPage: hasMoreProducts,
    isFetchingNextPage: loadingMore,
  } = useInfiniteQuery(productsInfiniteQueryOptions({ first: limit }));

  const error = queryError
    ? queryError.message || 'Failed to load products'
    : null;

  // Pages can overlap if the catalogue shifts between requests, so de-dupe.
  const products = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages ?? [])
      .flatMap((page) => page.products)
      .filter((product) => !seen.has(product.id) && seen.add(product.id));
  }, [data]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMoreProducts) {
      fetchNextPage();
    }
  };

  if (loading) {
    return (
      <div className="py-20">
        <div className="max-w-screen-2xl mx-auto px-8">
          <h2 className="text-center text-2xl md:text-3xl font-normal max-w-3xl mx-auto text-foreground">
            {title}
          </h2>
          <p className="text-center text-sm font-normal max-w-xl mx-auto text-muted-foreground mt-2.5 mb-16">
            {subtitle}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-square bg-zinc-100"></div>
                <div className="pt-4 space-y-2">
                  <div className="h-4 bg-zinc-200 w-4/5"></div>
                  <div className="h-4 bg-zinc-200 w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || products.length === 0) {
    return (
      <div className="py-20 bg-background">
        <div className="max-w-screen-2xl mx-auto px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-normal max-w-3xl mx-auto text-foreground">
            {title}
          </h2>
          <p className="text-sm font-normal max-w-xl mx-auto text-muted-foreground mt-2.5 mb-12">
            {subtitle}
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            {error ||
              'Our curated collection is being prepared. Please check back shortly.'}
          </p>
          {error && (
            <Button
              onClick={() => refetch()}
              variant="outline"
              size="lg"
              className="font-normal text-muted-foreground hover:text-foreground"
            >
              Try again
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="py-20">
      <div className="max-w-screen-2xl mx-auto px-8">
        <h2 className="text-center text-2xl md:text-3xl font-normal max-w-3xl mx-auto text-foreground">
          {title}
        </h2>
        <p className="text-center text-sm font-normal max-w-xl mx-auto text-muted-foreground mt-2.5 mb-16">
          {subtitle}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16 mb-20">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {showLoadMore && hasMoreProducts && (
          <div className="flex justify-center">
            <Button
              onClick={handleLoadMore}
              disabled={loadingMore}
              variant="outline"
              size="lg"
              className="font-normal text-muted-foreground hover:text-foreground"
            >
              {loadingMore && <Loader size={16} />}
              {loadingMore ? 'Loading' : 'Load more'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
