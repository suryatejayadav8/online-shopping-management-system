import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Star, ShieldCheck, Truck, Minus, Plus } from 'lucide-react';
import { catalogApi, extractErrorMessage } from '../services/api';
import type { Product } from '../types';
import { formatCurrency, resolveImageUrl } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    catalogApi
      .getProduct(Number(id))
      .then(setProduct)
      .catch((err) => setError(extractErrorMessage(err, 'Product not found.')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading product details..." />;
  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Product Unavailable</h1>
        <p className="mt-2 text-sm text-slate-500">{error || 'This item could not be found.'}</p>
        <Link to="/products" className="mt-6 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const outOfStock = product.stockQuantity <= 0;
  const hasDiscount = product.discountPercentage > 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }
    await addToCart(product.id, quantity);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-10">
        <div className="overflow-hidden rounded-2xl bg-slate-100">
          <img
            src={resolveImageUrl(product.imageUrl)}
            alt={product.name}
            className="h-full max-h-[480px] w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-brand-50 px-3 py-1 text-brand-700">{product.categoryName}</span>
              {product.brand && <span className="text-slate-500">Brand: {product.brand}</span>}
              <span className="text-slate-400">SKU: {product.sku}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900">{product.name}</h1>

            <div className="mt-3 flex items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 font-bold text-amber-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {Number(product.rating).toFixed(1)}
              </span>
              <span className="text-slate-500">({product.reviewCount} verified reviews)</span>
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900">{formatCurrency(product.effectivePrice)}</span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-slate-400 line-through">{formatCurrency(product.originalPrice)}</span>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                    Save {Math.round(product.discountPercentage)}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600">{product.description}</p>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">Availability</span>
                <span className={`font-bold ${outOfStock ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {outOfStock ? 'Out of Stock' : `${product.stockQuantity} unit(s) available`}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            {!outOfStock && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-slate-700">Quantity</span>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-slate-600 hover:text-brand-600 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-bold text-slate-900">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= product.stockQuantity}
                    onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                    className="p-2.5 text-slate-600 hover:text-brand-600 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <ShoppingCart className="h-5 w-5" />
              <span>{outOfStock ? 'Currently Out of Stock' : 'Add to Shopping Cart'}</span>
            </button>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-500">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 p-3">
                <Truck className="h-4 w-4 text-brand-600" />
                <span>Free delivery over ₹999</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 p-3">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Cash on Delivery supported</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
