import { useParams } from '@tanstack/react-router';
import ProductDetail from './product-detail/index';
import ProductRecommendations from './product-recommendations';

export default ProductDetail;

/**
 * Route body for /products/$handle — used as both the route component and its
 * pending component, since the skeleton comes from the same in-flight query.
 */
export function ProductPage() {
  const { handle } = useParams({ from: '/products/$handle' });

  return (
    <>
      <ProductDetail handle={handle} addToCartLabel="Add to Cart" />
      <ProductRecommendations title="You May Also Like" />
    </>
  );
}
