import { site } from '@/config/site';

// Builds the head tags each route used to declare through Next's `metadata`.
// Routes pass their own title; the store name is appended unless `absolute`.

interface SeoOptions {
  title: string;
  /** Use the title as-is rather than appending the store name. */
  absolute?: boolean;
  description?: string;
  /** Path for the canonical link and og:url, e.g. `/products/shirt`. */
  path?: string;
  image?: { url: string; alt?: string } | null;
}

export function seo({
  title,
  absolute = false,
  description = site.description,
  path,
  image,
}: SeoOptions) {
  const fullTitle = absolute ? title : `${title} — ${site.storeName}`;
  const url = path ? new URL(path, site.url).toString() : undefined;

  const meta = [
    { title: fullTitle },
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: site.storeName },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    ...(url ? [{ property: 'og:url', content: url }] : []),
    ...(image
      ? [
          { property: 'og:image', content: image.url },
          { property: 'og:image:alt', content: image.alt ?? title },
          { name: 'twitter:image', content: image.url },
        ]
      : []),
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
  ];

  const links = url ? [{ rel: 'canonical', href: url }] : [];

  return { meta, links };
}
