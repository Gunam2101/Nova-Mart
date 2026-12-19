import { ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../hooks/useToast';
import type { Product } from '../../types';
import { formatINR } from '../../utils/currency';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
}

/**
 * Reusable storefront product card showing image, category, rating, stock state, INR price, and quick Add to Cart.
 */
export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      return;
    }
    addToCart(product, 1);
    showToast('Added to cart', {
      description: `${product.name} (${formatINR(product.price)})`,
      variant: 'success',
    });
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-200 hover:border-zinc-300 hover:shadow-sm">
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-zinc-100"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {isOutOfStock ? (
            <Badge tone="danger">Out of Stock</Badge>
          ) : isLowStock ? (
            <Badge tone="warning">Only {product.stock} left</Badge>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
          <span className="font-medium tracking-wide uppercase">{product.category}</span>
          <span className="inline-flex items-center gap-1 font-medium text-zinc-700">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link to={`/products/${product.id}`} className="mt-1.5 block">
          <h3 className="line-clamp-2 text-base font-semibold text-zinc-900 transition-colors group-hover:text-teal-700">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div>
            <p className="tabular-nums text-lg font-bold text-zinc-900">
              {formatINR(product.price)}
            </p>
            <p className="text-[11px] text-zinc-500">
              {isOutOfStock ? 'Currently unavailable' : 'In Stock · Free ship ₹999+'}
            </p>
          </div>

          <Button
            size="sm"
            variant={isOutOfStock ? 'outline' : 'primary'}
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {isOutOfStock ? 'Sold Out' : 'Add'}
          </Button>
        </div>
      </div>
    </article>
  );
}
