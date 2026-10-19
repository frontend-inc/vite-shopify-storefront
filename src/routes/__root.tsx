import type { ReactNode } from 'react';
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouterState,
} from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import type { QueryClient } from '@tanstack/react-query';
import Header from '@/components/shopify/header';
import Footer from '@/components/shopify/footer';
import { site } from '@/config/site';
import { seo } from '@/lib/seo';
import stylesUrl from '@/styles.css?url';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => {
      const { meta, links } = seo({ title: site.storeName, absolute: true });
      return {
        meta: [
          { charSet: 'utf-8' },
          { name: 'viewport', content: 'width=device-width, initial-scale=1' },
          ...meta,
        ],
        links: [{ rel: 'stylesheet', href: stylesUrl }, ...links],
      };
    },
    // The document shell renders even when a route errors or 404s.
    shellComponent: RootDocument,
    component: RootLayout,
  }
);

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="font-body antialiased bg-background text-foreground m-0 p-0">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}

// Thin bar along the top while a route loader is still running.
function NavigationProgress() {
  const loading = useRouterState({ select: (s) => s.status === 'pending' });

  return (
    <div
      aria-hidden
      className={`fixed inset-x-0 top-0 z-100 h-0.5 origin-left bg-foreground transition-transform duration-500 ${
        loading ? 'scale-x-75' : 'scale-x-0 duration-0'
      }`}
    />
  );
}

function RootLayout() {
  return (
    <>
      <NavigationProgress />
      <div className="flex min-h-screen flex-col">
        {/* Header owns the cart drawer, search and account menu, so every
            route gets them by rendering here rather than page by page. */}
        <Header
          storeName={site.storeName}
          logoUrl={site.logoUrl}
          links={site.navLinks}
        />
        <div className="flex-1">
          <Outlet />
        </div>
        <Footer storeName={site.storeName} copyright={site.copyright} />
      </div>
    </>
  );
}
