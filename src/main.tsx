import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { ErrorMessage } from '@/components/route-states';
import './styles.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Catalogue data is fine to reuse for a minute across navigations.
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

const router = createRouter({
  routeTree,
  context: { queryClient },
  // Hovering a link starts its route loader, so most pages open instantly.
  defaultPreload: 'intent',
  // TanStack Query owns caching; always let loaders ask it.
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
  defaultErrorComponent: ({ error }) => <ErrorMessage error={error} />,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
);
