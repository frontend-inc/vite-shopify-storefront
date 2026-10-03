import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
import { routeTree } from './routeTree.gen';
import { ErrorMessage, NotFound } from '@/components/route-states';

// Start calls this once per request on the server and once in the browser, so
// each gets its own QueryClient and no cache is shared between visitors.
export function getRouter() {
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
    defaultNotFoundComponent: NotFound,
  });

  // Streams queries fetched during SSR to the client cache and wraps the app
  // in a QueryClientProvider.
  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
