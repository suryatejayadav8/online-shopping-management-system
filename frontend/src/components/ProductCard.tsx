import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, Eye } from 'lucide-react';
import type { Product } from '../types';
import { formatCurrency, resolveImageUrl } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const outOfStock = product.stockQuantity <= 0;
  const hasDiscount = product.discountPercentage > 0;

  const handleAdd = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await addToCart(product.id, 1);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link to={`/products/${product.id}`} className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={resolveImageUrl(product.imageUrl)}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-bold text-white shadow">
            {Math.round(product.discountPercentage)}% OFF
          </span>
        )}
        {outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-semibold uppercase tracking-wide text-brand-600">{product.categoryName}</span>
          <span className="inline-flex items-center gap-1 font-medium text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-1.5 line-clamp-2 text-base font-bold text-slate-900 hover:text-brand-600"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-slate-900">{formatCurrency(product.effectivePrice)}</span>
          {hasDiscount && (
            <span className="text-xs text-slate-400 line-through">{formatCurrency(product.originalPrice)}</span>
          )}
        </div>

        <p className="mt-1 text-xs font-medium text-slate-500">
          {outOfStock
            ? 'Currently unavailable'
            : product.stockQuantity <= 6
              ? `Only ${product.stockQuantity} left in stock`
              : 'In stock & ready to ship'}
        </p>

        <div className="mt-4 flex items-center gap-2 pt-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>{outOfStock ? 'Unavailable' : 'Add to Cart'}</span>
          </button>
          <Link
            to={`/products/${product.id}`}
            aria-label={`View details for ${product.name}`}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:border-brand-300 hover:text-brand-600"
          >
            <Eye className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
