import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { CartItemRow } from '../components/CartItemRow';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { formatCurrency } from '../utils/format';

export function CartPage() {
  const { cart, loading, updateQuantity, removeItem, clearCart } = useCart();
  const [confirmClear, setConfirmClear] = useState(false);

  if (loading && !cart) {
    return <LoadingSpinner label="Loading your shopping cart..." />;
  }

  const items = cart?.items ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">Shopping Cart</h1>
          <p className="mt-1 text-sm text-slate-500">
            {cart?.totalItems ?? 0} item(s) persisted in your account cart.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-4 text-xl font-bold text-slate-900">Your cart is empty</h2>
          <p className="mt-1 text-sm text-slate-500">Explore our catalog and add items you love.</p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>

          <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Order Summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-slate-900">{formatCurrency(cart?.subtotalAmount)}</dd>
              </div>
              <div className="flex justify-between text-emerald-600">
                <dt>Catalog Savings</dt>
                <dd className="font-semibold">-{formatCurrency(cart?.discountAmount)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Delivery Charges</dt>
                <dd className="font-semibold text-slate-900">
                  {cart && cart.shippingAmount === 0 ? 'FREE' : formatCurrency(cart?.shippingAmount)}
                </dd>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-extrabold text-slate-900">
                <dt>Total</dt>
                <dd>{formatCurrency(cart?.totalAmount)}</dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow hover:bg-brand-700"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-center text-xs text-slate-400">
              Free delivery on orders ₹999 or above. Prices are verified on our server.
            </p>
          </aside>
        </div>
      )}

      <ConfirmationDialog
        open={confirmClear}
        title="Clear shopping cart?"
        message="This will remove all items currently in your cart."
        confirmLabel="Clear Cart"
        danger
        onConfirm={async () => {
          setConfirmClear(false);
          await clearCart();
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
