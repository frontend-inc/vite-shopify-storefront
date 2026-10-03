import { createFileRoute } from '@tanstack/react-router';
import SearchResults from '@/components/shopify/search-results';
import { searchInfiniteQueryOptions } from '@/hooks/use-shopify-search';
import { seo } from '@/lib/seo';

interface SearchParams {
  q?: string;
}

export const Route = createFileRoute('/search')({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    q: typeof search.q === 'string' && search.q ? search.q : undefined,
  }),
  loaderDeps: ({ search: { q } }) => ({ q }),
  // First page for the default sort and no filters, matching SearchResults.
  loader: ({ deps: { q }, context: { queryClient } }) =>
    queryClient
      .ensureInfiniteQueryData(searchInfiniteQueryOptions({ query: q ?? '' }))
      .then(() => undefined, () => undefined),
  head: () =>
    seo({
      title: 'Search',
      description: 'Search the catalogue by product name, description or type.',
      path: '/search',
    }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  return <SearchResults query={q ?? ''} />;
}
