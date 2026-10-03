import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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
    // Provide the QueryClient from the app's own react-query import rather than
    // letting the SSR integration wrap it. react-query ships ESM and CJS builds;
    // if the integration is loaded through its CJS entry while the app imports
    // ESM, they hold separate React contexts and every useQuery fails during
    // SSR with "No QueryClient set" (seen in the nodesandbox runtime).
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

  // Streams queries fetched during SSR to the client cache. The provider is
  // the Wrap above, so the integration must not add its own.
  setupRouterSsrQueryIntegration({ router, queryClient, wrapQueryClient: false });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
