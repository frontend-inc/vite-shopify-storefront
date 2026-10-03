import React, { useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import ProductCard from './product-card';
import ProductFilters, { type ProductFilterFacet } from './product-filters';
import ProductToolbar from './product-toolbar';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import {
  collectionProductsInfiniteQueryOptions,
  type CollectionSortKey,
} from '@/hooks/use-shopify-collections';

const PAGE_SIZE = 24;

const GRID_CLASSES =
  'grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-x-8 gap-y-12';

interface SortOption {
  label: string;
  sortKey: CollectionSortKey;
  reverse: boolean;
}

const SORT_OPTIONS: SortOption[] = [
  { label: 'Featured', sortKey: 'COLLECTION_DEFAULT', reverse: false },
  { label: 'Best Selling', sortKey: 'BEST_SELLING', reverse: false },
  { label: 'Price: Low to High', sortKey: 'PRICE', reverse: false },
  { label: 'Price: High to Low', sortKey: 'PRICE', reverse: true },
  { label: 'Newest', sortKey: 'CREATED', reverse: true },
];

interface CollectionDetailProps {
  handle: string;
}

const CollectionDetail: React.FC<CollectionDetailProps> = ({ handle }) => {
  const [filters, setFilters] = useState<ProductFilterFacet[]>([]);
  const [sortIndex, setSortIndex] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const sort = SORT_OPTIONS[sortIndex];

  // Fall back to the handle until the collection's real title arrives.
  const formattedTitle = handle
    ? handle.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    : 'Collection';

  // Sort and filters are part of the query key, so changing either starts a
  // fresh first page.
  const {
    data,
    isPending: loading,
    error: queryError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage: loadingMore,
  } = useInfiniteQuery(
    collectionProductsInfiniteQueryOptions(handle, {
      first: PAGE_SIZE,
      sortKey: sort.sortKey,
      reverse: sort.reverse,
      filterInputs: activeFilters,
    })
  );

  const firstPage = data?.pages[0];
  const title = firstPage?.collection?.title ?? null;
  const error = queryError
    ? queryError.message || 'Failed to load collection'
    : firstPage && !firstPage.collection
      ? 'Collection not found'
      : null;

  const products = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages ?? [])
      .flatMap((page) => page.products)
      .filter((product) => !seen.has(product.id) && seen.add(product.id));
  }, [data]);

  // Keep the facet list stable while a selection is active, so options don't
  // disappear out from under the panel.
  useEffect(() => {
    if (firstPage && activeFilters.length === 0) setFilters(firstPage.filters);
  }, [firstPage, activeFilters.length]);

  const handleLoadMore = () => {
    if (!loadingMore && hasNextPage) fetchNextPage();
  };

  return (
    <section className="bg-background py-10">
      <div className="max-w-screen-2xl mx-auto px-8">
        <h1 className="text-3xl md:text-4xl font-normal text-foreground">
          {title || formattedTitle}
        </h1>

        <div className="mt-6">
          <ProductToolbar
            totalCount={products.length > 0 ? products.length : null}
            onOpenFilters={() => setFiltersOpen(true)}
            sortOptions={SORT_OPTIONS}
            sortIndex={sortIndex}
            onSortChange={setSortIndex}
            activeFilterCount={activeFilters.length}
          />
        </div>

        <div className="mt-8">
          {loading ? (
            <div className={GRID_CLASSES}>
              {Array.from({ length: 10 }).map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="aspect-square bg-zinc-100"></div>
                  <div className="pt-4 space-y-2">
                    <div className="h-4 w-4/5 bg-zinc-200"></div>
                    <div className="h-4 w-1/4 bg-zinc-200"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <p className="text-sm text-muted-foreground">{error}</p>
          ) : products.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {activeFilters.length > 0
                ? 'No products matched your filters.'
                : "This collection doesn't have any products yet."}
            </p>
          ) : (
            <>
              <div className={GRID_CLASSES}>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {hasNextPage && (
                <div className="mt-16 flex justify-center">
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
            </>
          )}
        </div>
      </div>

      <ProductFilters
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        filters={filters}
        activeFilters={activeFilters}
        onActiveFiltersChange={setActiveFilters}
      />
    </section>
  );
};

export default CollectionDetail;

/**
 * Route body for /collections/$handle — used as both the route component and
 * its pending component, since the page skeleton comes from the same query.
 */
export function CollectionPage() {
  const { handle } = useParams({ from: '/collections/$handle' });
  // Keyed so sort and filter state reset when moving between collections.
  return <CollectionDetail key={handle} handle={handle} />;
}
