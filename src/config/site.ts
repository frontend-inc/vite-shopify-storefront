/** Chrome shared by every route — rendered once in the root layout. */
export const site = {
  storeName: 'Shop',
  description: 'A Shopify storefront built with Vite, TanStack and Hydrogen.',
  // Absolute origin for canonical and Open Graph URLs.
  url:
    import.meta.env.VITE_SITE_URL ??
    (typeof window !== 'undefined'
      ? window.location.origin
      : 'http://localhost:5173'),
  logoUrl: '',
  copyright: '© 2026 Shop. All rights reserved.',
  // Literal paths (not `string`), so the router's typed links accept them.
  // Kept free of router imports: the route tree imports this file.
  navLinks: [
    { label: 'Products', url: '/' },
    { label: 'Collections', url: '/collections' },
  ] as const,
};
