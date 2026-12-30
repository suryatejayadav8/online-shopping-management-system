import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, resolveImageUrl } from '../utils/format';

export function WishlistPage() {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleMoveToCart = async (productId: number) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/wishlist' } });
      return;
    }
    await addToCart(productId, 1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEE7DF] pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Saved Items</span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">Your Wishlist</h1>
          <p className="mt-1 text-sm text-[#777777]">
            {items.length} saved electronics item(s) ready for your cart.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            Clear Wishlist
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-[#EEE7DF] bg-[#FFF9F3] p-14 text-center">
          <Heart className="mx-auto h-12 w-12 text-[#EF8954]" />
          <h2 className="mt-4 font-display text-2xl font-bold text-[#172C3A]">Your wishlist is empty</h2>
          <p className="mt-1.5 text-sm text-[#777777]">
            Save smartphones, laptops, headphones, or smartwatches you love for later.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#EF8954] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#E2743D]"
          >
            Explore Electronics
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => {
            const outOfStock = product.stockQuantity <= 0;
            const hasDiscount = product.discountPercentage > 0;
            return (
              <div
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#EEE7DF] bg-white shadow-card transition hover:border-[#EF8954]/50 hover:shadow-soft"
              >
                <Link to={`/products/${product.id}`} className="relative aspect-[4/3] overflow-hidden bg-[#FFF9F3]">
                  <img
                    src={resolveImageUrl(product.imageUrl)}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                  {hasDiscount && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#EF8954] px-2.5 py-1 text-[11px] font-bold text-white">
                      {Math.round(product.discountPercentage)}% OFF
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#EF8954]">
                      {product.brand || product.categoryName}
                    </span>
                    <Link
                      to={`/products/${product.id}`}
                      className="mt-1 block font-bold text-[#172C3A] hover:text-[#EF8954]"
                    >
                      {product.name}
                    </Link>
                    <p className={`mt-1 text-xs font-medium ${outOfStock ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {outOfStock ? 'Out of Stock' : `${product.stockQuantity} in stock`}
                    </p>
                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-[#172C3A]">
                        {formatCurrency(product.effectivePrice)}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-[#777777] line-through">
                          {formatCurrency(product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-[#EEE7DF] pt-4">
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleMoveToCart(product.id)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#EF8954] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#E2743D] disabled:bg-[#F8E5D6] disabled:text-[#777777]"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] p-2.5 text-[#777777] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
