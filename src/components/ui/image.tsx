import React from 'react';
import { cn } from '@/lib/utils';

// A small stand-in for `next/image`, covering the props this storefront uses.
// Shopify's CDN resizes on request via `?width=`, so CDN images get a real
// `srcset` and the browser picks a size from `sizes` — the same job Next's
// image optimiser did, without a server in the loop.

const WIDTHS = [160, 320, 480, 640, 960, 1280, 1600, 2048];

const isShopifyCdn = (src: string) => {
  try {
    const { hostname } = new URL(src);
    return hostname === 'cdn.shopify.com' || hostname.endsWith('.shopify.com');
  } catch {
    return false;
  }
};

const withWidth = (src: string, width: number) => {
  const url = new URL(src);
  url.searchParams.set('width', String(width));
  return url.toString();
};

type ImageProps = Omit<
  React.ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'width' | 'height'
> & {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** Absolutely fills the nearest positioned ancestor, like next/image. */
  fill?: boolean;
  /** Above-the-fold image: load eagerly at high priority. */
  priority?: boolean;
};

export const Image: React.FC<ImageProps> = ({
  src,
  alt,
  width,
  height,
  fill = false,
  priority = false,
  sizes,
  className,
  ...props
}) => {
  const resizable = isShopifyCdn(src);
  // With `sizes` (or `fill`) the browser picks from a width ladder; a fixed
  // thumbnail only needs its own size at 1x and 2x.
  const fixedWidth = !fill && !sizes ? width : undefined;

  const srcSet = !resizable
    ? undefined
    : fixedWidth
      ? `${withWidth(src, fixedWidth)} 1x, ${withWidth(src, fixedWidth * 2)} 2x`
      : WIDTHS.map((w) => `${withWidth(src, w)} ${w}w`).join(', ');

  return (
    <img
      {...props}
      src={resizable ? withWidth(src, fixedWidth ?? 1280) : src}
      srcSet={srcSet}
      sizes={fill ? (sizes ?? '100vw') : sizes}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={cn(fill && 'absolute inset-0 h-full w-full', className)}
    />
  );
};

export default Image;
