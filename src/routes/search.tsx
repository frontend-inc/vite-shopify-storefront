import { createFileRoute } from '@tanstack/react-router';
import SearchResults from '@/components/shopify/search-results';
import { seo } from '@/lib/seo';

interface SearchParams {
  q?: string;
}

export const Route = createFileRoute('/search')({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    q: typeof search.q === 'string' && search.q ? search.q : undefined,
  }),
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
