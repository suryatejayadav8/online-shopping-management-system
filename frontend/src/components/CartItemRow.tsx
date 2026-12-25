import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem } from '../types';
import { formatCurrency, resolveImageUrl } from '../utils/format';

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (itemId: number, qty: number) => void;
  onRemove: (itemId: number) => void;
}

export function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
      <Link to={`/products/${item.productId}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
        <img
          src={resolveImageUrl(item.imageUrl)}
          alt={item.productName}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="flex-1">
        <Link to={`/products/${item.productId}`} className="text-base font-bold text-slate-900 hover:text-brand-600">
          {item.productName}
        </Link>
        {item.brand && <p className="text-xs text-slate-500">Brand: {item.brand}</p>}
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-sm font-bold text-slate-900">{formatCurrency(item.unitPrice)}</span>
          {item.discountPercentage > 0 && (
            <span className="text-xs text-slate-400 line-through">{formatCurrency(item.originalPrice)}</span>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">Available stock: {item.availableStock}</p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50">
          <button
            type="button"
            aria-label={`Decrease quantity of ${item.productName}`}
            disabled={item.quantity <= 1}
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            className="p-2 text-slate-600 hover:text-brand-600 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-bold text-slate-900">{item.quantity}</span>
          <button
            type="button"
            aria-label={`Increase quantity of ${item.productName}`}
            disabled={item.quantity >= item.availableStock}
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            className="p-2 text-slate-600 hover:text-brand-600 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="w-24 text-right font-extrabold text-slate-900">{formatCurrency(item.lineTotal)}</div>

        <button
          type="button"
          aria-label={`Remove ${item.productName}`}
          onClick={() => onRemove(item.id)}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
