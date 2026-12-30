import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Star, Heart } from 'lucide-react';
import type { Product } from '../types';
import { formatCurrency, resolveImageUrl } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const outOfStock = product.stockQuantity <= 0;
  const hasDiscount = product.discountPercentage > 0;
  const wishlisted = isInWishlist(product.id);

  const handleAdd = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await addToCart(product.id, 1);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#EEE7DF] bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-[#EF8954]/50 hover:shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#FFF9F3]">
        <Link to={`/products/${product.id}`} className="block h-full w-full">
          <img
            src={resolveImageUrl(product.imageUrl)}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-[#EF8954] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            {Math.round(product.discountPercentage)}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-sm transition ${
            wishlisted
              ? 'border-[#EF8954] text-[#EF8954]'
              : 'border-[#EEE7DF] text-[#172C3A] hover:border-[#EF8954] hover:text-[#EF8954]'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#EF8954]' : ''}`} />
        </button>

        {outOfStock && (
          <span className="absolute bottom-3 left-3 rounded-full bg-[#172C3A]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
            Out of Stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-semibold uppercase tracking-wider text-[#EF8954]">
              {product.brand || product.categoryName}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#172C3A]">
              <Star className="h-3.5 w-3.5 fill-[#EF8954] text-[#EF8954]" />
              {Number(product.rating).toFixed(1)}
            </span>
          </div>

          <Link
            to={`/products/${product.id}`}
            className="mt-1.5 line-clamp-2 block text-[15px] font-bold leading-snug text-[#172C3A] transition group-hover:text-[#EF8954]"
          >
            {product.name}
          </Link>

          <p className="mt-0.5 text-[11px] text-[#777777]">{product.categoryName}</p>

          <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-extrabold text-[#172C3A]">
              {formatCurrency(product.effectivePrice)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xs text-[#777777] line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
                <span className="text-[11px] font-bold text-[#EF8954]">
                  Save {Math.round(product.discountPercentage)}%
                </span>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 pt-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF8954] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#E2743D] disabled:cursor-not-allowed disabled:bg-[#F8E5D6] disabled:text-[#777777]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{outOfStock ? 'Unavailable' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
