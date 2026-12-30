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
    <div className="flex flex-col gap-4 rounded-2xl border border-[#EEE7DF] bg-white p-4 shadow-card transition hover:border-[#EF8954]/50 sm:flex-row sm:items-center">
      <Link to={`/products/${item.productId}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#EEE7DF] bg-[#FFF9F3]">
        <img
          src={resolveImageUrl(item.imageUrl)}
          alt={item.productName}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <Link to={`/products/${item.productId}`} className="font-semibold text-[#172C3A] transition hover:text-[#EF8954]">
          {item.productName}
        </Link>
        {item.brand && <p className="mt-0.5 text-xs text-[#777777]">Brand: {item.brand}</p>}
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-sm font-bold text-[#172C3A]">{formatCurrency(item.unitPrice)}</span>
          {item.discountPercentage > 0 && (
            <>
              <span className="text-xs text-[#777777] line-through">{formatCurrency(item.originalPrice)}</span>
              <span className="text-[11px] font-bold text-[#EF8954]">-{Math.round(item.discountPercentage)}%</span>
            </>
          )}
        </div>
        <p className="mt-1 text-xs text-[#777777]">Available stock: {item.availableStock}</p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="flex items-center rounded-xl border border-[#EEE7DF] bg-[#FFF9F3]">
          <button
            type="button"
            aria-label={`Decrease quantity of ${item.productName}`}
            disabled={item.quantity <= 1}
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            className="p-2 text-[#172C3A] transition hover:text-[#EF8954] disabled:opacity-35"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-bold text-[#172C3A]">{item.quantity}</span>
          <button
            type="button"
            aria-label={`Increase quantity of ${item.productName}`}
            disabled={item.quantity >= item.availableStock}
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            className="p-2 text-[#172C3A] transition hover:text-[#EF8954] disabled:opacity-35"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="w-24 text-right font-bold text-[#172C3A]">
          {formatCurrency(item.lineTotal)}
        </div>

        <button
          type="button"
          aria-label={`Remove ${item.productName}`}
          onClick={() => onRemove(item.id)}
          className="rounded-xl p-2 text-[#777777] transition hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
