import { createFileRoute } from '@tanstack/react-router';
import { ProductPage } from '@/components/shopify/product-detail';
import {
  productQueryOptions,
  productRecommendationsQueryOptions,
} from '@/hooks/use-shopify-products';
import { truncate } from '@/lib/utils';
import { site } from '@/config/site';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/products/$handle')({
  // Split the page and its pending state into one chunk; they share a body.
  codeSplitGroupings: [['component', 'pendingComponent']],
  loader: async ({ params: { handle }, context: { queryClient } }) => {
    // ProductDetail renders its own empty state, so a failed lookup here falls
    // back to generic tags rather than an error page.
    const product = await queryClient
      .ensureQueryData(productQueryOptions(handle))
      .catch(() => null);

    // Await the recommendations too: a fetch still in flight during SSR renders
    // the loading skeleton on the server but the settled result on the client,
    // which is a hydration mismatch. A failure just leaves the section out.
    if (product) {
      await queryClient
        .ensureQueryData(productRecommendationsQueryOptions(product.id))
        .catch(() => undefined);
    }

    return { product };
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) return seo({ title: 'Product' });

    const image = product.images.edges[0]?.node;

    return seo({
      title: product.title,
      description: product.description
        ? truncate(product.description, 160)
        : site.description,
      path: `/products/${product.handle}`,
      image: image ? { url: image.url, alt: image.altText ?? product.title } : null,
    });
  },
  pendingComponent: ProductPage,
  component: ProductPage,
});
