import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingBag,
  Zap,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Minus,
  Plus,
  Heart,
} from 'lucide-react';
import { catalogApi, extractErrorMessage } from '../services/api';
import type { Product } from '../types';
import { formatCurrency, resolveImageUrl } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ProductGrid } from '../components/ProductGrid';

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);
    catalogApi
      .getProduct(Number(id))
      .then((prod) => {
        if (!active) return;
        setProduct(prod);
        setActiveImage(resolveImageUrl(prod.imageUrl));
        setQuantity(1);
        catalogApi
          .listProducts({ categoryId: prod.categoryId, size: 5 })
          .then((res) => {
            if (active) {
              setRelated(res.content.filter((item) => item.id !== prod.id).slice(0, 4));
            }
          })
          .catch(() => {});
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Product not found.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading product details..." />;
  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#172C3A]">Product Unavailable</h1>
        <p className="mt-2 text-sm text-[#777777]">{error || 'This item could not be found.'}</p>
        <Link to="/products" className="mt-6 inline-block rounded-xl bg-[#EF8954] px-5 py-2.5 text-sm font-semibold text-white">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const outOfStock = product.stockQuantity <= 0;
  const hasDiscount = product.discountPercentage > 0;
  const wishlisted = isInWishlist(product.id);
  const primaryImg = resolveImageUrl(product.imageUrl);
  const galleryImages = [primaryImg, primaryImg, primaryImg];

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }
    await addToCart(product.id, quantity);
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }
    await addToCart(product.id, quantity);
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#777777] transition hover:text-[#EF8954]">
        <ArrowLeft className="h-4 w-4" />
        Back to Electronics
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 rounded-[28px] border border-[#EEE7DF] bg-white p-6 shadow-soft lg:grid-cols-2 lg:p-10">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3]">
            <img
              src={activeImage || primaryImg}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            {hasDiscount && (
              <span className="absolute left-4 top-4 rounded-full bg-[#EF8954] px-3 py-1 text-xs font-bold text-white shadow-sm">
                {Math.round(product.discountPercentage)}% OFF
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {galleryImages.map((img, idx) => (
              <button
                key={`${product.id}-thumb-${idx}`}
                type="button"
                onClick={() => setActiveImage(img)}
                className={`overflow-hidden rounded-xl border bg-[#FFF9F3] transition ${
                  idx === 0 ? 'border-[#EF8954] ring-2 ring-[#F8E5D6]' : 'border-[#EEE7DF] hover:border-[#EF8954]/60'
                }`}
              >
                <img
                  src={img}
                  alt={`${product.name} view ${idx + 1}`}
                  className={`h-20 w-full object-cover ${idx === 1 ? 'scale-110' : idx === 2 ? 'object-top' : ''}`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <Link
                to={`/products?categoryId=${product.categoryId}`}
                className="rounded-full bg-[#F8E5D6] px-3 py-1 font-bold text-[#172C3A] transition hover:bg-[#EF8954] hover:text-white"
              >
                {product.categoryName}
              </Link>
              {product.brand && (
                <span className="font-semibold uppercase tracking-wider text-[#EF8954]">
                  {product.brand}
                </span>
              )}
              <span className="font-mono text-[#777777]">SKU: {product.sku}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-[#172C3A] sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF9F3] border border-[#EEE7DF] px-2.5 py-1 font-bold text-[#172C3A]">
                <Star className="h-4 w-4 fill-[#EF8954] text-[#EF8954]" />
                {Number(product.rating).toFixed(1)}
              </span>
              <span className="text-[#777777]">({product.reviewCount} verified customer ratings)</span>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#172C3A]">
                {formatCurrency(product.effectivePrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-[#777777] line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                  <span className="rounded-full bg-[#F8E5D6] px-3 py-0.5 text-xs font-bold text-[#EF8954]">
                    Save {Math.round(product.discountPercentage)}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#777777]">{product.description}</p>

            {/* Specifications Table */}
            <div className="mt-6 rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#172C3A]">
                Product Specifications
              </h2>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <div>
                  <dt className="text-[#777777]">Brand</dt>
                  <dd className="font-semibold text-[#172C3A]">{product.brand || 'Authorized Tech'}</dd>
                </div>
                <div>
                  <dt className="text-[#777777]">Category</dt>
                  <dd className="font-semibold text-[#172C3A]">{product.categoryName}</dd>
                </div>
                <div>
                  <dt className="text-[#777777]">SKU Code</dt>
                  <dd className="font-mono font-semibold text-[#172C3A]">{product.sku}</dd>
                </div>
                <div>
                  <dt className="text-[#777777]">Availability</dt>
                  <dd className={`font-bold ${outOfStock ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {outOfStock ? 'Out of Stock' : `${product.stockQuantity} unit(s) ready`}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-7 space-y-4">
            {!outOfStock && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-[#172C3A]">Quantity</span>
                <div className="flex items-center rounded-xl border border-[#EEE7DF] bg-[#FFF9F3]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-[#172C3A] transition hover:text-[#EF8954] disabled:opacity-35"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-bold text-[#172C3A]">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= product.stockQuantity}
                    onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                    className="p-2.5 text-[#172C3A] transition hover:text-[#EF8954] disabled:opacity-35"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#EF8954] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E2743D] disabled:cursor-not-allowed disabled:bg-[#F8E5D6] disabled:text-[#777777]"
              >
                <ShoppingBag className="h-5 w-5" />
                <span>{outOfStock ? 'Currently Out of Stock' : 'Add to Cart'}</span>
              </button>

              {!outOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#172C3A] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#244357]"
                >
                  <Zap className="h-4 w-4 text-[#EF8954]" />
                  <span>Buy Now</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-semibold transition ${
                  wishlisted
                    ? 'border-[#EF8954] bg-[#FFF9F3] text-[#EF8954]'
                    : 'border-[#EEE7DF] bg-white text-[#172C3A] hover:border-[#EF8954] hover:text-[#EF8954]'
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#EF8954]' : ''}`} />
                <span className="sm:hidden lg:inline">{wishlisted ? 'Saved' : 'Wishlist'}</span>
              </button>
            </div>

            {/* Delivery Information */}
            <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-4 text-xs text-[#777777] sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-[#172C3A]" />
                <span>Free delivery above &#8377;999</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 shrink-0 text-[#172C3A]" />
                <span>Easy 7-day return policy</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#172C3A]" />
                <span>Cash on Delivery ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Electronics */}
      {related.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#172C3A]">Related Electronics</h2>
              <p className="mt-1 text-sm text-[#777777]">More hardware in {product.categoryName}</p>
            </div>
            <Link to={`/products?categoryId=${product.categoryId}`} className="text-sm font-semibold text-[#EF8954] hover:underline">
              Explore Category &rarr;
            </Link>
          </div>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
